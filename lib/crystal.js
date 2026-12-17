import * as THREE from 'three'
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js'

// Cut the two uprights and the double-pointed crosspiece as separate solids.
function cutStone(blade) {
  const points = []
  if (!blade) {
    for (const sign of [-1, 1]) {
      const rings = [[0, .267, .237], [.81, .264, .218], [.998, .255, .142], [1.04, .223, .095]]
      for (const [height, width, depth] of rings) {
        for (let i = 0; i < 8; i++) {
          const angle = (i + .5) * Math.PI / 4
          const x = Math.cos(angle) * width / Math.cos(Math.PI / 8)
          const z = Math.sin(angle) * depth / Math.cos(Math.PI / 8)
          points.push(new THREE.Vector3(x, height * sign, z))
        }
      }
      points.push(new THREE.Vector3(0, sign * .81, .258))
      points.push(new THREE.Vector3(.04, sign * .64, -.27))
    }
  } else {
    for (const sign of [-1, 1]) {
      points.push(new THREE.Vector3(1.28 * sign, 0, 0))
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4
        points.push(new THREE.Vector3(.41 * sign, .177 * Math.cos(angle), .125 * Math.sin(angle)))
      }
    }
  }
  return new ConvexGeometry(points)
}

function gemstone(geometry, blade, texture) {
  const planes = []
  const {position, normal} = geometry.attributes
  for (let i = 0; i < position.count; i += 3) {
    const n = new THREE.Vector3().fromBufferAttribute(normal, i)
    const distance = n.dot(new THREE.Vector3().fromBufferAttribute(position, i))
    const plane = new THREE.Vector4(n.x, n.y, n.z, distance)
    if (!planes.some(p => p.dot(plane) - p.w * distance > .999999)) planes.push(plane)
  }
  return new THREE.ShaderMaterial({
    defines: {FACETS: planes.length},
    uniforms: {studioMap: {value: texture}, planes: {value: planes}, tint: {value: blade ? .65 : 1.0}},
    vertexShader: `
      varying vec3 point, faceNormal, eye;
      void main() {
        point = position;
        faceNormal = normal;
        eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform mat4 modelMatrix;
      uniform vec4 planes[FACETS];
      uniform float tint;
      uniform sampler2D studioMap;
      // Project the painted refractions in object space so they stay on the
      // stone during rotation. The blade uses its own local axes.
      vec3 cutColor(vec3 p) {
        vec2 uv;
        if (tint < .9) {
          uv = vec2(.502,.478) + mat2(.267,.131,-.131,.267) * p.xy;
        } else {
          float side = sign(modelMatrix[3].x);
          uv = vec2(.501 + .181*side,.471) + p.xy * vec2(.295,.296);
          // Continue the column behind the raised blade without painting a
          // second copy of its bright stripe on the upright.
          float gap = uv.y - (.478 + .49*(uv.x-.502));
          float across = smoothstep(-.077,.077,gap);
          vec2 lower = vec2(uv.x, uv.y - gap - .084);
          vec2 upper = vec2(uv.x, uv.y - gap + .084);
          vec3 bridge = mix(texture2D(studioMap,lower).rgb, texture2D(studioMap,upper).rgb,across);
          vec3 front = mix(bridge, texture2D(studioMap,uv).rgb, smoothstep(.055,.083,abs(gap)));
          vec2 edgeUV = vec2(.32 + .30*p.z, .47 + .292*p.y);
          vec3 edge = texture2D(studioMap,edgeUV).rgb;
          return mix(front, edge*.62, smoothstep(.22,.265,abs(p.x)));
        }
        return texture2D(studioMap, uv).rgb;
      }
      varying vec3 point, faceNormal, eye;
      vec3 studio(vec3 ray) {
        vec3 d = mat3(modelMatrix) * ray;
        float u = d.x + .37*d.y + .12*d.z;
        vec3 light = mix(vec3(.001,.003,.016),vec3(.07,.18,.32), smoothstep(-.9,.84,d.y));
        light += vec3(.3,.82,1.) * pow(max(0.,1.-abs(u+.45)),9.);
        light += vec3(.8,.3,1.) * pow(max(0.,1.-abs(d.x-.78*d.y-.42)),19.);
        light += vec3(2.9,3.,3.2) * (1.-smoothstep(.025,.068,abs(u-.24)));
        light += vec3(1.6,2.,2.4) * (1.-smoothstep(.025,.12,abs(d.y+.56)));
        light += vec3(.85,1.2,1.7) * smoothstep(.71,.8,d.y);
        return light;
      }
      void main() {
        vec3 incident = normalize(point-eye);
        vec3 n = normalize(faceNormal);
        vec3 ray = refract(incident,n,1./1.55);
        vec3 p = point;
        vec3 energy = vec3(1.);
        vec3 color = vec3(0.);
        // Clip the internal ray against every cut plane, then bounce it
        // until it can leave the stone. Distance controls blue absorption.
        for (int bounce=0; bounce<5; bounce++) {
          float travel = 100.;
          vec3 wall = n;
          for (int i=0; i<FACETS; i++) {
            vec4 plane = planes[i];
            float cosine = dot(ray,plane.xyz);
            if (cosine > .0001) {
              float t = (plane.w-dot(p,plane.xyz))/cosine;
              if (t < travel) { travel = t; wall = plane.xyz; }
            }
          }
          p += travel*ray;
          energy *= exp(-vec3(1.65,.58,.19)*travel*tint);
          vec3 transmitted = refract(ray,-wall,1.55);
          if (dot(transmitted,transmitted) > .1) {
            vec3 dispersion = .035*wall;
            vec3 light = vec3(studio(transmitted+dispersion).r,studio(transmitted).g,studio(transmitted-dispersion).b);
            color += energy*light*.85;
            energy *= .15;
          }
          ray = reflect(ray,wall);
        }
        float fresnel = .13 + .87*pow(1.+dot(incident,n),4.);
        vec3 highlight = studio(reflect(incident,n));
        color += energy*studio(ray)*.55;
        vec3 painted = cutColor(point);
        float glint = pow(max(0., dot(reflect(incident,n), normalize(vec3(.46,.22,.86)))), 75.);
        float front = smoothstep(.05,.85,abs(n.z));
        color = painted * (1.08 + .48*highlight) + color * mix(.13,.026,front)
              + highlight * (.009 + .18*pow(fresnel,2.)) + vec3(.55,.85,1.)*glint*.52;
        gl_FragColor = vec4(1.-exp(-color*1.32),1.);
        #include <colorspace_fragment>
      }`,
  })
}

export function mountCrystal(canvas, stage) {
  const isLowEnd = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4
  const renderSize = isLowEnd ? 320 : 420
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isLowEnd,
    powerPreference: 'high-performance',
  })
  renderer.setSize(renderSize, renderSize, false)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(23, 1, .1, 20)
  camera.position.z = 7
  const body = new THREE.Group()
  scene.add(body)
  const texture = new THREE.TextureLoader().load('/images/crystal-studio.png', () => {
    if (!disposed) {
      renderer.render(scene, camera)
      canvas.style.opacity = '1'
      canvas.parentElement.dataset.ready = 'true'
    }
  })
  texture.colorSpace = THREE.SRGBColorSpace
  let disposed = false
  const column = cutStone(false)
  const glass = gemstone(column, false, texture)
  const blade = cutStone(true)
  const ice = gemstone(blade, true, texture)
  for (const side of [-1, 1]) {
    const upright = new THREE.Mesh(column, glass)
    upright.position.x = .607 * side
    body.add(upright)
  }
  const beam = new THREE.Mesh(blade, ice)
  beam.rotation.z = .455
  beam.position.set(0, .019, .32)
  body.add(beam)
  const outlines = []
  const rim = new THREE.LineBasicMaterial({color: 0xcdfaff, transparent: true, opacity: .16})
  for (const mesh of body.children) {
    const edges = new THREE.EdgesGeometry(mesh.geometry, 8)
    mesh.add(new THREE.LineSegments(edges, rim))
    outlines.push(edges)
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const hitArea = canvas.parentElement || stage
  let frame = 0
  let targetX = .045
  let targetY = -.095
  let dragging = false
  let lastX = 0
  let lastY = 0
  body.rotation.set(targetX,targetY,0)
  function startLoop() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function draw() {
    body.rotation.x += (targetX-body.rotation.x)*.14
    body.rotation.y += (targetY-body.rotation.y)*.14
    renderer.render(scene,camera)
    frame = Math.abs(targetX-body.rotation.x)+Math.abs(targetY-body.rotation.y) > .001 ? requestAnimationFrame(draw) : 0
  }
  function onStageMove(event) {
    if (motion.matches || dragging || event.pointerType === 'touch') return
    const rect = stage.getBoundingClientRect()
    targetX = ((event.clientY-rect.top)/rect.height-.5)*.94
    targetY = ((event.clientX-rect.left)/rect.width-.5)*1.65
    startLoop()
  }
  function onStageLeave() {
    if (dragging) return
    targetX = .045
    targetY = -.095
    startLoop()
  }
  function onDragDown(event) {
    if (motion.matches) return
    dragging = true
    lastX = event.clientX
    lastY = event.clientY
    hitArea.setPointerCapture?.(event.pointerId)
    startLoop()
  }
  function onDragMove(event) {
    if (!dragging || motion.matches) return
    const dx = event.clientX - lastX
    const dy = event.clientY - lastY
    lastX = event.clientX
    lastY = event.clientY
    targetY += dx * .014
    targetX = Math.max(-1.05, Math.min(1.05, targetX + dy * .011))
    startLoop()
  }
  function onDragEnd(event) {
    if (!dragging) return
    dragging = false
    hitArea.releasePointerCapture?.(event.pointerId)
    targetX = .045
    targetY = -.095
    startLoop()
  }
  function preventTouchScroll(event) {
    if (event.cancelable) event.preventDefault()
  }
  draw()
  stage.addEventListener('pointermove', onStageMove)
  stage.addEventListener('pointerleave', onStageLeave)
  hitArea.addEventListener('pointerdown', onDragDown)
  hitArea.addEventListener('pointermove', onDragMove)
  hitArea.addEventListener('pointerup', onDragEnd)
  hitArea.addEventListener('pointercancel', onDragEnd)
  hitArea.addEventListener('touchmove', preventTouchScroll, {passive: false})
  return () => {
    disposed = true
    texture.dispose()
    stage.removeEventListener('pointermove', onStageMove)
    stage.removeEventListener('pointerleave', onStageLeave)
    hitArea.removeEventListener('pointerdown', onDragDown)
    hitArea.removeEventListener('pointermove', onDragMove)
    hitArea.removeEventListener('pointerup', onDragEnd)
    hitArea.removeEventListener('pointercancel', onDragEnd)
    hitArea.removeEventListener('touchmove', preventTouchScroll)
    cancelAnimationFrame(frame)
    for (const resource of [column,blade,glass,ice,rim,...outlines,renderer]) resource.dispose()
  }
}

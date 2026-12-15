import * as THREE from 'three'
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js'

// Cut the two uprights and the double-pointed crosspiece as separate solids.
function cutStone(blade) {
  const points = []
  if (!blade) for (const sign of [-1, 1]) {
    const rings = [[0, .265, .23], [.79, .264, .23], [.98, .246, .211], [1.04, .168, .133]]
    for (const [height, width, depth] of rings) {
      for (let i = 0; i < 8; i++) {
        const angle = (i + .5) * Math.PI / 4
        const x = Math.cos(angle) * width / Math.cos(Math.PI / 8)
        const z = Math.sin(angle) * depth / Math.cos(Math.PI / 8)
        points.push(new THREE.Vector3(x, height * sign, z))
      }
    }
  }
  if (blade) {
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

function gemstone(geometry, blade) {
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
    uniforms: {planes: {value: planes}, tint: {value: blade ? .65 : 1.0}},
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
      varying vec3 point, faceNormal, eye;
      vec3 studio(vec3 ray) {
        vec3 d = mat3(modelMatrix) * ray;
        float u = d.x + .37*d.y + .12*d.z;
        vec3 light = mix(vec3(.006,.023,.09),vec3(.24,.62,1.), smoothstep(-.9,.84,d.y));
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
        color = mix(color,highlight,fresnel) + .095*highlight*highlight;
        gl_FragColor = vec4(1.-exp(-color*1.32),1.);
        #include <colorspace_fragment>
      }`,
  })
}

export function mountCrystal(canvas, stage) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true})
  renderer.setSize(512, 512, false)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(23, 1, .1, 20)
  camera.position.z = 7
  const body = new THREE.Group()
  scene.add(body)
  const column = cutStone(false)
  const glass = gemstone(column, false)
  const blade = cutStone(true)
  const ice = gemstone(blade, true)
  for (const side of [-1, 1]) {
    const upright = new THREE.Mesh(column, glass)
    upright.position.x = .615 * side
    body.add(upright)
  }
  const beam = new THREE.Mesh(blade, ice)
  beam.rotation.z = .455
  beam.position.z = .245
  body.add(beam)
  const outlines = []
  const rim = new THREE.LineBasicMaterial({color: 0xcdfaff, transparent: true, opacity: .39})
  for (const mesh of body.children) {
    const edges = new THREE.EdgesGeometry(mesh.geometry, 8)
    mesh.add(new THREE.LineSegments(edges, rim))
    outlines.push(edges)
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let targetX = .13
  let targetY = -.29
  body.rotation.set(targetX,targetY,0)
  function draw() {
    body.rotation.x += (targetX-body.rotation.x)*.14
    body.rotation.y += (targetY-body.rotation.y)*.14
    renderer.render(scene,camera)
    frame = Math.abs(targetX-body.rotation.x)+Math.abs(targetY-body.rotation.y) > .001 ? requestAnimationFrame(draw) : 0
  }
  function move(event) {
    if (motion.matches) return
    const rect = stage.getBoundingClientRect()
    const reset = event.type !== 'pointermove'
    targetX = reset ? .13 : ((event.clientY-rect.top)/rect.height-.5)*.94
    targetY = reset ? -.29 : ((event.clientX-rect.left)/rect.width-.5)*1.65
    if (!frame) frame = requestAnimationFrame(draw)
  }
  draw()
  canvas.style.opacity = '1'
  canvas.parentElement.dataset.ready = 'true'
  const events = ['pointermove','pointerleave','pointercancel']
  events.forEach(type => stage.addEventListener(type,move))
  return () => {
    events.forEach(type => stage.removeEventListener(type,move))
    cancelAnimationFrame(frame)
    for (const resource of [column,blade,glass,ice,rim,...outlines,renderer]) resource.dispose()
  }
}

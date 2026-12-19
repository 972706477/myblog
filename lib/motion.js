'use client'

import {animate, createScope, onScroll, spring, stagger, waapi} from 'animejs'

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * 基于 WAAPI（硬件合成线程）的轻量交错入场动画，对老电脑零主线程重绘压力。
 */
export function runStaggerEntrance(root, selector, {
  y = 18,
  duration = 520,
  step = 55,
  delay = 0,
  ease = 'outExpo',
} = {}) {
  if (!root || prefersReducedMotion()) return () => {}
  const targets = root.querySelectorAll(selector)
  if (!targets.length) return () => {}

  const anim = waapi.animate(targets, {
    opacity: [0, 1],
    translate: [`0 ${y}px`, '0 0px'],
    duration,
    delay: stagger(step, {start: delay}),
    ease,
  })

  return () => {
    try {
      anim.cancel()
    } catch {
      // 忽略已结束动画的清理异常
    }
  }
}

/**
 * 基于 Anime.js createScope + onScroll 的滚动入场（触发一次后即停止，不拖累滚动）。
 */
export function bindScrollReveals(root, selector, {
  y = 24,
  duration = 620,
  ease = 'outExpo',
} = {}) {
  if (!root || prefersReducedMotion()) return () => {}
  const nodes = root.querySelectorAll(selector)
  if (!nodes.length) return () => {}

  const scope = createScope({root}).add(() => {
    nodes.forEach((node) => {
      animate(node, {
        opacity: [0, 1],
        y: [y, 0],
        duration,
        ease,
        autoplay: onScroll({
          enter: 'bottom-=60 top',
          once: true,
        }),
      })
    })
  })

  return () => scope.revert()
}

/**
 * 轻量物理弹簧微按压反馈（用于按钮点击、复制成功、切换箭头等）。
 */
export function pulseSpring(target, {scale = 0.93} = {}) {
  if (!target || prefersReducedMotion()) return
  animate(target, {
    scale: [scale, 1],
    ease: spring({bounce: 0.42, duration: 360}),
  })
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'

interface CountUpOptions {
  duration?: number
  delay?: number
  startOnView?: boolean
}

interface CountUpResult {
  ref: React.RefObject<HTMLSpanElement | null>
  value: number
}

/**
 * Animates a number from 0 to `target` once it scrolls into view.
 * Attach `ref` to the element that renders the value.
 */
export function useCountUp(
  target: number,
  { duration = 1.1, delay = 0, startOnView = true }: CountUpOptions = {},
): CountUpResult {
  const ref = useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, margin: '-32px' })
  const reduceMotion = useReducedMotion()
  const [value, setValue] = useState(reduceMotion ? target : 0)

  useEffect(() => {
    if (reduceMotion) {
      setValue(target)
      return
    }
    if (startOnView && !inView) return

    const controls = animate(0, target, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setValue(latest),
    })
    return () => controls.stop()
  }, [target, duration, delay, inView, reduceMotion, startOnView])

  return { ref, value }
}

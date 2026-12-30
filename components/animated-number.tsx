'use client'

import { useCountUp } from '@/hooks/use-count-up'
import { cn } from '@/lib/utils'

interface AnimatedNumberProps {
  value: number
  format: (value: number) => string
  duration?: number
  delay?: number
  className?: string
}

export function AnimatedNumber({
  value,
  format,
  duration,
  delay,
  className,
}: AnimatedNumberProps) {
  const { ref, value: animated } = useCountUp(value, { duration, delay })
  return (
    <span ref={ref} className={cn('numeric', className)}>
      {format(animated)}
    </span>
  )
}

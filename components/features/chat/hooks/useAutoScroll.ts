import { useCallback, useEffect, useRef, useState } from "react"

const STICK_THRESHOLD_PX = 80

export function useAutoScroll<T extends HTMLElement>(
  dependencyKey: string | number
) {
  const containerRef = useRef<T | null>(null)
  const shouldStickRef = useRef(true)
  const [isAtBottom, setIsAtBottom] = useState(true)

  const checkIsNearBottom = useCallback((el: HTMLElement) => {
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight
    return distance <= STICK_THRESHOLD_PX
  }, [])

  const handleScroll = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const nearBottom = checkIsNearBottom(el)
    shouldStickRef.current = nearBottom
    setIsAtBottom(nearBottom)
  }, [checkIsNearBottom])

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = containerRef.current
    if (!el) return
    shouldStickRef.current = true
    setIsAtBottom(true)
    el.scrollTo({
      top: el.scrollHeight,
      behavior,
    })
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    if (shouldStickRef.current) {
      el.scrollTop = el.scrollHeight
      setIsAtBottom(true)
    }
  }, [dependencyKey])

  return {
    containerRef,
    isAtBottom,
    handleScroll,
    scrollToBottom,
  }
}

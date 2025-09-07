"use client"

import { useEffect, useRef } from "react"

interface TouchControlsOptions {
  onSwipe: (direction: "up" | "down" | "left" | "right") => void
  onTap: (x: number, y: number) => void
  minSwipeDistance?: number
}

export function useTouchControls({ onSwipe, onTap, minSwipeDistance = 50 }: TouchControlsOptions) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0]
      touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    }

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current) return

      const touch = e.changedTouches[0]
      const deltaX = touch.clientX - touchStartRef.current.x
      const deltaY = touch.clientY - touchStartRef.current.y
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

      if (distance < minSwipeDistance) {
        // Treat as tap
        onTap(touch.clientX, touch.clientY)
      } else {
        // Treat as swipe
        const absDeltaX = Math.abs(deltaX)
        const absDeltaY = Math.abs(deltaY)

        if (absDeltaX > absDeltaY) {
          // Horizontal swipe
          onSwipe(deltaX > 0 ? "right" : "left")
        } else {
          // Vertical swipe
          onSwipe(deltaY > 0 ? "down" : "up")
        }
      }

      touchStartRef.current = null
    }

    const handleTouchCancel = () => {
      touchStartRef.current = null
    }

    document.addEventListener("touchstart", handleTouchStart, { passive: true })
    document.addEventListener("touchend", handleTouchEnd, { passive: true })
    document.addEventListener("touchcancel", handleTouchCancel, { passive: true })

    return () => {
      document.removeEventListener("touchstart", handleTouchStart)
      document.removeEventListener("touchend", handleTouchEnd)
      document.removeEventListener("touchcancel", handleTouchCancel)
    }
  }, [onSwipe, onTap, minSwipeDistance])
}

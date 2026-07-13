import { reaction } from '@/constant'
import type { LikeType } from '@/lib/api'
import type { ReactNode } from 'react'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

interface ReactionButtonProps {
    value?: LikeType
    onChange: (type: LikeType) => void
    children: ReactNode
    className?: string
}

const POPUP_GAP = 8
const POPUP_VIEWPORT_MARGIN = 8

export function ReactionButton({ value, onChange, children, className }: ReactionButtonProps) {
    const [showReactionBox, setShowReactionBox] = useState(false)
    const [popupStyle, setPopupStyle] = useState<React.CSSProperties>({
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 99,
        visibility: 'hidden',
    })

    const wrapperRef = useRef<HTMLDivElement | null>(null)
    const popupRef = useRef<HTMLDivElement | null>(null)
    const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isLongPress = useRef(false)

    const handleReact = (type: LikeType) => {
        onChange(type)
        setShowReactionBox(false)
    }

    const openBox = useCallback(() => setShowReactionBox(true), [])
    const scheduleClose = useCallback(() => {
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = setTimeout(() => {
            setShowReactionBox(false)
        }, 300)
    }, [])
    const cancelClose = useCallback(() => {
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = null
    }, [])

    useLayoutEffect(() => {
        if (!showReactionBox) return
        const wrapper = wrapperRef.current
        const popup = popupRef.current
        if (!wrapper || !popup) return

        const place = () => {
            const wr = wrapper.getBoundingClientRect()
            const pr = popup.getBoundingClientRect()
            const half = pr.width / 2
            let left = wr.left + wr.width / 2
            left = Math.max(half + POPUP_VIEWPORT_MARGIN, Math.min(window.innerWidth - half - POPUP_VIEWPORT_MARGIN, left))
            const top = Math.max(POPUP_VIEWPORT_MARGIN, wr.top - POPUP_GAP)
            setPopupStyle({
                position: 'fixed',
                left,
                top,
                transform: 'translate(-50%, -100%)',
                zIndex: 99,
            })
        }
        place()
        window.addEventListener('scroll', place, true)
        window.addEventListener('resize', place)
        return () => {
            window.removeEventListener('scroll', place, true)
            window.removeEventListener('resize', place)
        }
    }, [showReactionBox])

    const handleMouseEnter = () => {
        cancelClose()
        if (!showReactionBox) {
            hoverTimerRef.current = setTimeout(openBox, 500)
        }
    }

    const handleMouseLeave = () => {
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
        scheduleClose()
    }

    const handleTouchStart = () => {
        isLongPress.current = false
        longPressTimerRef.current = setTimeout(() => {
            isLongPress.current = true
            setShowReactionBox(true)
        }, 500)
    }

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current)

        if (isLongPress.current) {
            e.preventDefault()
        }
    }

    const handleMainClick = () => {
        if (!isLongPress.current) {
            if (value) {
                handleReact(value)
            } else {
                handleReact('LIKE')
            }
        }
    }

    return (
        <div className="_reaction_wrapper" ref={wrapperRef} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
            <button
                type="button"
                className={className}
                onClick={handleMainClick}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {children}
            </button>

            {showReactionBox
                ? createPortal(
                      <div
                          ref={popupRef}
                          className="_reaction_popup_box"
                          style={popupStyle}
                          onMouseEnter={cancelClose}
                          onMouseLeave={scheduleClose}
                      >
                          {(Object.keys(reaction) as LikeType[]).map((key) => (
                              <button
                                  key={key}
                                  type="button"
                                  className="_reaction_popup_item"
                                  onClick={(e) => {
                                      e.stopPropagation()
                                      handleReact(key)
                                  }}
                              >
                                  {reaction[key]}
                              </button>
                          ))}
                      </div>,
                      document.body,
                  )
                : null}
        </div>
    )
}

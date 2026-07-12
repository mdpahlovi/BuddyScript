import { reaction } from '@/constant'
import type { LikeType } from '@/lib/api'
import { useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface ReactionButtonProps {
    value?: LikeType
    onChange: (type: LikeType) => void
    children: ReactNode
    className?: string
}

export function ReactionButton({ value, onChange, children, className }: ReactionButtonProps) {
    const [showReactionBox, setShowReactionBox] = useState(false)

    const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isLongPress = useRef(false)

    const handleReact = (type: LikeType) => {
        onChange(type)
        setShowReactionBox(false)
    }

    const handleMouseEnter = () => {
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = null

        if (!showReactionBox) {
            hoverTimerRef.current = setTimeout(() => {
                setShowReactionBox(true)
            }, 500)
        }
    }

    const handleMouseLeave = () => {
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)

        hoverTimerRef.current = setTimeout(() => {
            setShowReactionBox(false)
        }, 300)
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
        <div className="_reaction_wrapper" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
            {showReactionBox ? (
                <div className="_reaction_popup_box">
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
                </div>
            ) : null}
            <button
                type="button"
                className={className}
                onClick={handleMainClick}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {children}
            </button>
        </div>
    )
}

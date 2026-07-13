import { useCreateComment } from '@/lib/api'
import { resolveUserImage } from '@/lib/utils'
import { useRouteContext } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

const MAX_LENGTH = 5000

interface CreateCommentProps {
    postId: string
    parentId?: string
    placeholder?: string
    autoFocus?: boolean
    onSubmitted?: () => void
}

export function CreateComment({ postId, parentId, placeholder = 'Write a comment', autoFocus, onSubmitted }: CreateCommentProps) {
    const { user } = useRouteContext({ from: '/__main/' })
    const createComment = useCreateComment(postId, user)

    const [content, setContent] = useState('')
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        if (autoFocus && textareaRef.current) {
            textareaRef.current.focus()
        }
    }, [autoFocus])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const trimmed = content.trim()
        if (!trimmed || createComment.isPending) return
        if (trimmed.length > MAX_LENGTH) return

        createComment.mutate(
            { content: trimmed, parentId: parentId ?? null },
            {
                onSuccess: () => {
                    setContent('')
                    onSubmitted?.()
                },
            },
        )
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            handleSubmit(e)
        }
    }

    return (
        <div className="_feed_inner_comment_box">
            <form className="_feed_inner_comment_box_form" onSubmit={handleSubmit}>
                <div className="_feed_inner_comment_box_content">
                    <div className="_feed_inner_comment_box_content_image">
                        <img src={resolveUserImage(user)} alt="" className="_comment_img" />
                    </div>
                    <div className="_feed_inner_comment_box_content_txt">
                        <textarea
                            ref={textareaRef}
                            className="form-control _comment_textarea"
                            placeholder={placeholder}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            onKeyDown={handleKeyDown}
                            maxLength={MAX_LENGTH}
                            rows={1}
                        ></textarea>
                    </div>
                </div>
                <div className="_feed_inner_comment_box_icon">
                    <button
                        type="submit"
                        className="_feed_inner_comment_box_icon_btn"
                        disabled={!content.trim() || createComment.isPending}
                        title="Post comment"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path
                                d="M3.4 20.4l17.45-7.48a1 1 0 000-1.84L3.4 3.6a.993.993 0 00-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z"
                                fill={content.trim() ? '#377DFF' : '#00000078'}
                            />
                        </svg>
                    </button>
                </div>
            </form>
        </div>
    )
}

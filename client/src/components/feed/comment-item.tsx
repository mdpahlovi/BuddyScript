import { reaction } from '@/constant'
import type { Comment } from '@/lib/api'
import { useCommentLike, useDeleteComment, useUpdateComment } from '@/lib/api'
import { capitalize, resolveUserImage, timeAgo } from '@/lib/utils'
import { useRouteContext } from '@tanstack/react-router'
import { useState } from 'react'
import { CreateComment } from './create-comment'
import { ReactionButton } from './reaction-button'

const MAX_LENGTH = 5000

interface CommentItemProps {
    postId: string
    comment: Comment
    depth?: number
}

export function CommentItem({ postId, comment, depth = 0 }: CommentItemProps) {
    const { user } = useRouteContext({ from: '/__main/' })
    const updateComment = useUpdateComment(postId)
    const deleteComment = useDeleteComment(postId)
    const { react, unreact, isPending } = useCommentLike(postId, comment)

    const isOwner = user.id === comment.userId

    const [isEditing, setIsEditing] = useState(false)
    const [draft, setDraft] = useState(comment.content ?? '')
    const [isReplying, setIsReplying] = useState(false)
    const [confirmDelete, setConfirmDelete] = useState(false)

    const ownLikeType = comment.ownLikeType ?? null

    const handleReact = (type: Parameters<typeof react.mutate>[0]) => {
        if (isPending) return
        if (ownLikeType === type) {
            unreact.mutate()
        } else {
            react.mutate(type)
        }
    }

    const handleSaveEdit = () => {
        const trimmed = draft.trim()
        if (!trimmed || trimmed === comment.content || updateComment.isPending) return
        updateComment.mutate({ commentId: comment.id, content: trimmed }, { onSuccess: () => setIsEditing(false) })
    }

    const handleDelete = () => {
        deleteComment.mutate(comment.id, { onSuccess: () => setConfirmDelete(false) })
    }

    return (
        <div className="_comment_main">
            <div className="_comment_image">
                <img src={resolveUserImage(comment.user)} alt="" className="_comment_img1" />
            </div>
            <div className="_comment_area">
                <div className="_comment_details">
                    <div className="_comment_details_top">
                        <div className="_comment_name">
                            <h4 className="_comment_name_title">
                                {comment.user.firstName} {comment.user.lastName}
                            </h4>
                        </div>
                        {isOwner && !isEditing ? (
                            <div className="_comment_actions d-flex gap-2 ms-2">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-link p-0 _comment_action_btn"
                                    title="Edit"
                                    onClick={() => {
                                        setDraft(comment.content ?? '')
                                        setIsEditing(true)
                                    }}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                    </svg>
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-link p-0 _comment_action_btn"
                                    title="Delete"
                                    onClick={() => setConfirmDelete(true)}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                </button>
                            </div>
                        ) : null}
                    </div>

                    {isEditing ? (
                        <div className="_comment_editarea">
                            <textarea
                                className="form-control _comment_textarea"
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                maxLength={MAX_LENGTH}
                                rows={2}
                                autoFocus
                            />
                            <div className="d-flex gap-2 mt-2">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-primary"
                                    disabled={!draft.trim() || draft.trim() === comment.content || updateComment.isPending}
                                    onClick={handleSaveEdit}
                                >
                                    {updateComment.isPending ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-light"
                                    onClick={() => {
                                        setIsEditing(false)
                                        setDraft(comment.content ?? '')
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="_comment_status">
                            <p className="_comment_status_text">
                                <span>{comment.content}</span>
                            </p>
                        </div>
                    )}

                    {comment.likeCount > 0 ? (
                        <div className="_total_reactions">
                            <span className="_reaction_like _total_react">{ownLikeType ? reaction[ownLikeType] : reaction['LIKE']}</span>
                            <span className="_total">{comment.likeCount}</span>
                        </div>
                    ) : null}

                    {!isEditing ? (
                        <div className="_comment_reply">
                            <div className="_comment_reply_num">
                                <ul className="_comment_reply_list">
                                    <li>
                                        <ReactionButton
                                            className={`_comment_like_link${ownLikeType ? ' _comment_liked' : ''}`}
                                            value={ownLikeType ?? undefined}
                                            onChange={handleReact}
                                        >
                                            <span>{capitalize(ownLikeType || 'Like')}</span>
                                        </ReactionButton>
                                    </li>
                                    <span>•</span>
                                    <li>
                                        <span role="button" onClick={() => setIsReplying((v) => !v)}>
                                            {isReplying ? 'Cancel' : 'Reply'}
                                        </span>
                                    </li>
                                    <span>•</span>
                                    <li>
                                        <span className="_time_link">{timeAgo(new Date(comment.createdAt))}</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    ) : null}
                </div>

                {confirmDelete ? (
                    <div className="_comment_delete_confirm d-flex align-items-center gap-2">
                        <span className="_comment_status_text">Delete this comment?</span>
                        <button type="button" className="btn btn-sm btn-danger" disabled={deleteComment.isPending} onClick={handleDelete}>
                            {deleteComment.isPending ? 'Deleting...' : 'Delete'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-sm btn-light"
                            disabled={deleteComment.isPending}
                            onClick={() => setConfirmDelete(false)}
                        >
                            Cancel
                        </button>
                    </div>
                ) : null}

                {isReplying ? (
                    <div className="_comment_reply_form mt-3 mb-3">
                        <CreateComment
                            postId={postId}
                            parentId={comment.id}
                            placeholder={`Reply to ${comment.user.firstName}`}
                            autoFocus
                            onSubmitted={() => setIsReplying(false)}
                        />
                    </div>
                ) : null}

                {comment.replies.length > 0 ? (
                    <div className="_comment_thread" style={{ marginTop: '8px', paddingLeft: '8px' }}>
                        {comment.replies.map((reply) => (
                            <CommentItem key={reply.id} postId={postId} comment={reply} depth={depth + 1} />
                        ))}
                    </div>
                ) : null}
            </div>
        </div>
    )
}

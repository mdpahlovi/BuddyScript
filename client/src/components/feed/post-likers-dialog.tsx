import { reaction } from '@/constant'
import { usePostLikers } from '@/lib/api'
import { resolveUserImage } from '@/lib/utils'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

interface PostLikersDialogProps {
    postId: string
    open: boolean
    onClose: () => void
}

export function PostLikersDialog({ postId, open, onClose }: PostLikersDialogProps) {
    const { data, isLoading, isError, refetch } = usePostLikers(postId, open)

    useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', onKey)
        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.removeEventListener('keydown', onKey)
            document.body.style.overflow = prevOverflow
        }
    }, [open, onClose])

    if (!open) return null

    const likers = data?.data.data ?? []
    const total = likers.length

    return createPortal(
        <>
            <div className="modal-backdrop fade show" style={{ zIndex: 9999 }} onClick={onClose} />
            <div
                className="modal fade show d-block"
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                style={{ zIndex: 9999 }}
                onClick={onClose}
            >
                <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Reactions{total ? ` (${total})` : ''}</h5>
                            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
                        </div>
                        <div className="modal-body">
                            {isLoading ? (
                                <div className="text-center py-4 text-muted">Loading reactions...</div>
                            ) : isError ? (
                                <div className="text-center py-4">
                                    <span className="text-danger d-block mb-2">Failed to load reactions.</span>
                                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => refetch()}>
                                        Retry
                                    </button>
                                </div>
                            ) : likers.length === 0 ? (
                                <div className="text-center py-4 text-muted">No reactions yet.</div>
                            ) : (
                                <ul className="list-unstyled mb-0">
                                    {likers.map((like, index) => (
                                        <li
                                            key={like.userId}
                                            className={`d-flex align-items-center gap-2 py-2${index !== 0 ? ' border-top' : ''}`}
                                        >
                                            <img src={resolveUserImage(like.user)} alt="" className="_react_dialog_avatar" />
                                            <span className="flex-fill fw-medium">
                                                {like.user.firstName} {like.user.lastName}
                                            </span>
                                            <span className="_react_dialog_reaction" title={like.type} aria-label={like.type}>
                                                {reaction[like.type]}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>,
        document.body,
    )
}

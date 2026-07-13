import type { Post } from '@/lib/api'
import { useComments } from '@/lib/api'
import { CommentItem } from './comment-item'
import { CreateComment } from './create-comment'

type PostCommentsProps = {
    post: Post
    isCommentsOpen: boolean
    setIsCommentsOpen: React.Dispatch<React.SetStateAction<boolean>>
}

export function PostComments({ post, isCommentsOpen }: PostCommentsProps) {
    const commentsQuery = useComments(post.id, isCommentsOpen)

    const rootComments = commentsQuery.data?.data.data ?? []
    const isLoading = commentsQuery.isLoading && isCommentsOpen
    const isError = commentsQuery.isError

    if (!isCommentsOpen) return null

    return (
        <>
            <div className="_padd_l24 _padd_r24 _mar_t24">
                <CreateComment postId={post.id} />
            </div>

            <div className="_timline_comment_main">
                {isLoading ? (
                    <div className="_comment_empty text-center py-3">
                        <span className="_comment_status_text">Loading comments...</span>
                    </div>
                ) : isError ? (
                    <div className="_comment_empty text-center py-3">
                        <span className="_comment_status_text">Failed to load comments.</span>
                        <button type="button" className="btn btn-sm btn-link p-0 ms-2" onClick={() => commentsQuery.refetch()}>
                            Retry
                        </button>
                    </div>
                ) : rootComments.length === 0 ? (
                    <div className="_comment_empty text-center py-3">
                        <span className="_comment_status_text">No comments yet. Be the first to comment.</span>
                    </div>
                ) : (
                    rootComments.map((comment) => <CommentItem key={comment.id} postId={post.id} comment={comment} />)
                )}
            </div>
        </>
    )
}

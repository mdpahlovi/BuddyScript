import { reaction } from '@/constant'
import type { Post } from '@/lib/api'
import { usePostLike } from '@/lib/api'
import { capitalize, resolveUserImage } from '@/lib/utils'
import { useRouteContext } from '@tanstack/react-router'
import { useState } from 'react'
import { PostLikersDialog } from './post-likers-dialog'
import { ReactionButton } from './reaction-button'

type PostReactionProps = {
    post: Post
    isCommentsOpen: boolean
    setIsCommentsOpen: React.Dispatch<React.SetStateAction<boolean>>
}

export function PostReaction({ post, isCommentsOpen, setIsCommentsOpen }: PostReactionProps) {
    const { user } = useRouteContext({ from: '/__main/' })
    const { react, unreact, isPending } = usePostLike(post, user)
    const [isLikersOpen, setIsLikersOpen] = useState(false)

    const userLikeType = post.userLikeType ?? null
    const recentLikers = (post.likes ?? []).slice(0, 3)
    const restLikeCount = Math.max(0, post.likeCount - recentLikers.length)

    const handleReact = (type: Parameters<typeof react.mutate>[0]) => {
        if (isPending) return

        if (userLikeType === type) {
            unreact.mutate()
        } else {
            react.mutate(type)
        }
    }

    return (
        <>
            {post.likeCount || post.commentCount ? (
                <div className="_feed_inner_timeline_total_reacts _padd_l24 _padd_r24 _mar_b24">
                    <div className="_feed_inner_timeline_total_reacts_image _padd_l16" onClick={() => setIsLikersOpen(true)}>
                        {recentLikers.map((liker) => (
                            <img key={liker.user.id} src={resolveUserImage(liker.user)} alt="Image" className="_react_img" />
                        ))}
                        {restLikeCount > 0 ? <p className="_feed_inner_timeline_total_reacts_para">{restLikeCount}+</p> : null}
                    </div>
                    <div className="_feed_inner_timeline_total_reacts_txt">
                        {post.commentCount ? (
                            <p className="_feed_inner_timeline_total_reacts_para1">
                                <a href="#0">
                                    <span>{post.commentCount}</span> Comment
                                </a>
                            </p>
                        ) : null}
                        <p className="_feed_inner_timeline_total_reacts_para2">
                            <span>122</span> Share
                        </p>
                    </div>
                </div>
            ) : null}

            <PostLikersDialog postId={post.id} open={isLikersOpen} onClose={() => setIsLikersOpen(false)} />

            <div className="_feed_inner_timeline_reaction">
                <ReactionButton
                    className={`_feed_inner_timeline_reaction_emoji _feed_reaction ${userLikeType ? '_feed_reaction_active' : ''}`}
                    value={userLikeType ?? undefined}
                    onChange={handleReact}
                >
                    <span className="_feed_inner_timeline_reaction_link">
                        {userLikeType ? (
                            reaction[userLikeType]
                        ) : (
                            <svg
                                className="_reaction_svg"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 16 16"
                            >
                                <path d="M6.956 1.745C7.021.81 7.908.087 8.864.325l.261.066c.463.116.874.456 1.012.965.22.816.533 2.511.062 4.51a10 10 0 0 1 .443-.051c.713-.065 1.669-.072 2.516.21.518.173.994.681 1.2 1.273.184.532.16 1.162-.234 1.733q.086.18.138.363c.077.27.113.567.113.856s-.036.586-.113.856c-.039.135-.09.273-.16.404.169.387.107.819-.003 1.148a3.2 3.2 0 0 1-.488.901c.054.152.076.312.076.465 0 .305-.089.625-.253.912C13.1 15.522 12.437 16 11.5 16H8c-.605 0-1.07-.081-1.466-.218a4.8 4.8 0 0 1-.97-.484l-.048-.03c-.504-.307-.999-.609-2.068-.722C2.682 14.464 2 13.846 2 13V9c0-.85.685-1.432 1.357-1.615.849-.232 1.574-.787 2.132-1.41.56-.627.914-1.28 1.039-1.639.199-.575.356-1.539.428-2.59z" />
                            </svg>
                        )}
                        <span>{capitalize(userLikeType || 'Like')}</span>
                    </span>
                </ReactionButton>
                <button
                    type="button"
                    className={`_feed_inner_timeline_reaction_comment _feed_reaction${isCommentsOpen ? ' _feed_reaction_active' : ''}`}
                    onClick={() => setIsCommentsOpen((open) => !open)}
                >
                    <span className="_feed_inner_timeline_reaction_link">
                        <svg
                            className="_reaction_svg"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 21 21"
                        >
                            <path
                                stroke="#000"
                                d="M1 10.5c0-.464 0-.696.009-.893A9 9 0 019.607 1.01C9.804 1 10.036 1 10.5 1v0c.464 0 .696 0 .893.009a9 9 0 018.598 8.598c.009.197.009.429.009.893v6.046c0 1.36 0 2.041-.317 2.535a2 2 0 01-.602.602c-.494.317-1.174.317-2.535.317H10.5c-.464 0-.696 0-.893-.009a9 9 0 01-8.598-8.598C1 11.196 1 10.964 1 10.5v0z"
                            />
                            <path stroke="#000" strokeLinecap="round" strokeLinejoin="round" d="M6.938 9.313h7.125M10.5 14.063h3.563" />
                        </svg>
                        Comment
                    </span>
                </button>
                <button className="_feed_inner_timeline_reaction_share _feed_reaction">
                    <span className="_feed_inner_timeline_reaction_link">
                        <svg
                            className="_reaction_svg"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 21"
                        >
                            <path
                                stroke="#000"
                                strokeLinejoin="round"
                                d="M23 10.5L12.917 1v5.429C3.267 6.429 1 13.258 1 20c2.785-3.52 5.248-5.429 11.917-5.429V20L23 10.5z"
                            />
                        </svg>
                        Share
                    </span>
                </button>
            </div>
        </>
    )
}

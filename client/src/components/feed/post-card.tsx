import type { Post, UpdatePostPayload } from '@/lib/api'
import { PostsKey, postApi } from '@/lib/api'
import { capitalize, resolveUserImage, timeAgo } from '@/lib/utils'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouteContext } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'react-toastify'
import { PostComments } from './post-comments'
import { PostReaction } from './post-reaction'

export function PostCard({ post }: { post: Post }) {
    const { user } = useRouteContext({ from: '/__main/' })
    const queryClient = useQueryClient()
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isCommentsOpen, setIsCommentsOpen] = useState(false)

    const isPrivate = post.visibility === 'PRIVATE'

    const updateMutation = useMutation({
        mutationFn: (payload: UpdatePostPayload) => postApi.update(post.id, payload),
        onSuccess: () => {
            toast.success('Post updated successfully')
            setIsDropdownOpen(false)
            queryClient.invalidateQueries({ queryKey: PostsKey })
        },
        onError: () => {
            toast.error('Failed to update post visibility')
        },
    })

    const deleteMutation = useMutation({
        mutationFn: () => postApi.remove(post.id),
        onSuccess: () => {
            toast.success('Post deleted successfully')
            setIsDropdownOpen(false)
            queryClient.invalidateQueries({ queryKey: PostsKey })
        },
        onError: () => {
            toast.error('Failed to delete post')
        },
    })

    const handleToggleVisibility = () => {
        if (updateMutation.isPending) return
        updateMutation.mutate({ visibility: isPrivate ? 'PUBLIC' : 'PRIVATE' })
    }

    const handleDelete = () => {
        if (deleteMutation.isPending) return
        if (window.confirm('Are you sure you want to delete this post?')) {
            deleteMutation.mutate()
        }
    }

    return (
        <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
            <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
                <div className="_feed_inner_timeline_post_top">
                    <div className="_feed_inner_timeline_post_box">
                        <div className="_feed_inner_timeline_post_box_image">
                            <img src={resolveUserImage(post.user)} alt="" className="_post_img" />
                        </div>
                        <div className="_feed_inner_timeline_post_box_txt">
                            <h4 className="_feed_inner_timeline_post_box_title">
                                {post.user.firstName} {post.user.lastName}
                            </h4>
                            <p className="_feed_inner_timeline_post_box_para">
                                {timeAgo(new Date(post.createdAt))} • {capitalize(post.visibility)}
                            </p>
                        </div>
                    </div>
                    <div className="_feed_inner_timeline_post_box_dropdown">
                        <div className="_feed_timeline_post_dropdown">
                            <button
                                type="button"
                                className="_feed_timeline_post_dropdown_link"
                                onClick={() => setIsDropdownOpen((open) => !open)}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="4" height="17" fill="none" viewBox="0 0 4 17">
                                    <circle cx="2" cy="2" r="2" fill="#C4C4C4" />
                                    <circle cx="2" cy="8" r="2" fill="#C4C4C4" />
                                    <circle cx="2" cy="15" r="2" fill="#C4C4C4" />
                                </svg>
                            </button>
                        </div>
                        {/* <!--Dropdown--> */}
                        <div className={`_feed_timeline_dropdown _timeline_dropdown${isDropdownOpen ? ' show' : ''}`}>
                            <ul className="_feed_timeline_dropdown_list">
                                <li className="_feed_timeline_dropdown_item">
                                    <a href="#0" className="_feed_timeline_dropdown_link">
                                        <span>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 18 18">
                                                <path
                                                    stroke="#1890FF"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1.2"
                                                    d="M14.25 15.75L9 12l-5.25 3.75v-12a1.5 1.5 0 011.5-1.5h7.5a1.5 1.5 0 011.5 1.5v12z"
                                                />
                                            </svg>
                                        </span>
                                        Save Post
                                    </a>
                                </li>
                                <li className="_feed_timeline_dropdown_item">
                                    <a href="#0" className="_feed_timeline_dropdown_link">
                                        <span>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="22" fill="none" viewBox="0 0 20 22">
                                                <path
                                                    fill="#377DFF"
                                                    fillRule="evenodd"
                                                    d="M7.547 19.55c.533.59 1.218.915 1.93.915.714 0 1.403-.324 1.938-.916a.777.777 0 011.09-.056c.318.284.344.77.058 1.084-.832.917-1.927 1.423-3.086 1.423h-.002c-1.155-.001-2.248-.506-3.077-1.424a.762.762 0 01.057-1.083.774.774 0 011.092.057zM9.527 0c4.58 0 7.657 3.543 7.657 6.85 0 1.702.436 2.424.899 3.19.457.754.976 1.612.976 3.233-.36 4.14-4.713 4.478-9.531 4.478-4.818 0-9.172-.337-9.528-4.413-.003-1.686.515-2.544.973-3.299l.161-.27c.398-.679.737-1.417.737-2.918C1.871 3.543 4.948 0 9.528 0zm0 1.535c-3.6 0-6.11 2.802-6.11 5.316 0 2.127-.595 3.11-1.12 3.978-.422.697-.755 1.247-.755 2.444.173 1.93 1.455 2.944 7.986 2.944 6.494 0 7.817-1.06 7.988-3.01-.003-1.13-.336-1.681-.757-2.378-.526-.868-1.12-1.851-1.12-3.978 0-2.514-2.51-5.316-6.111-5.316z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                        </span>
                                        Turn On Notification
                                    </a>
                                </li>
                                {user.id === post.user.id ? (
                                    <>
                                        <li className="_feed_timeline_dropdown_item">
                                            <button
                                                type="button"
                                                className="_feed_timeline_dropdown_link"
                                                onClick={handleToggleVisibility}
                                                disabled={updateMutation.isPending}
                                            >
                                                <span>
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        width="18"
                                                        height="18"
                                                        fill="none"
                                                        viewBox="0 0 18 18"
                                                    >
                                                        <path
                                                            stroke="#1890FF"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.2"
                                                            d="M14.25 2.25H3.75a1.5 1.5 0 00-1.5 1.5v10.5a1.5 1.5 0 001.5 1.5h10.5a1.5 1.5 0 001.5-1.5V3.75a1.5 1.5 0 00-1.5-1.5zM6.75 6.75l4.5 4.5M11.25 6.75l-4.5 4.5"
                                                        />
                                                    </svg>
                                                </span>
                                                {updateMutation.isPending ? 'Saving...' : isPrivate ? 'Show' : 'Hide'}
                                            </button>
                                        </li>
                                        <li className="_feed_timeline_dropdown_item">
                                            <a href="#0" className="_feed_timeline_dropdown_link">
                                                <span>
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        width="18"
                                                        height="18"
                                                        fill="none"
                                                        viewBox="0 0 18 18"
                                                    >
                                                        <path
                                                            stroke="#1890FF"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.2"
                                                            d="M8.25 3H3a1.5 1.5 0 00-1.5 1.5V15A1.5 1.5 0 003 16.5h10.5A1.5 1.5 0 0015 15V9.75"
                                                        />
                                                        <path
                                                            stroke="#1890FF"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.2"
                                                            d="M13.875 1.875a1.591 1.591 0 112.25 2.25L9 11.25 6 12l.75-3 7.125-7.125z"
                                                        />
                                                    </svg>
                                                </span>
                                                Edit Post
                                            </a>
                                        </li>
                                        <li className="_feed_timeline_dropdown_item">
                                            <button
                                                type="button"
                                                className="_feed_timeline_dropdown_link"
                                                onClick={handleDelete}
                                                disabled={deleteMutation.isPending}
                                            >
                                                <span>
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        width="18"
                                                        height="18"
                                                        fill="none"
                                                        viewBox="0 0 18 18"
                                                    >
                                                        <path
                                                            stroke="#1890FF"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.2"
                                                            d="M2.25 4.5h13.5M6 4.5V3a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0112 3v1.5m2.25 0V15a1.5 1.5 0 01-1.5 1.5h-7.5a1.5 1.5 0 01-1.5-1.5V4.5h10.5zM7.5 8.25v4.5M10.5 8.25v4.5"
                                                        />
                                                    </svg>
                                                </span>
                                                {deleteMutation.isPending ? 'Deleting...' : 'Delete Post'}
                                            </button>
                                        </li>
                                    </>
                                ) : null}
                            </ul>
                        </div>
                    </div>
                </div>
                {post.content ? <h4 className="_feed_inner_timeline_post_title">{post.content}</h4> : null}
                {post.image ? (
                    <div className="_feed_inner_timeline_image">
                        <img src={post.image} alt="" className="_time_img" />
                    </div>
                ) : null}
            </div>
            <PostReaction post={post} isCommentsOpen={isCommentsOpen} setIsCommentsOpen={setIsCommentsOpen} />
            <PostComments post={post} isCommentsOpen={isCommentsOpen} setIsCommentsOpen={setIsCommentsOpen} />
        </div>
    )
}

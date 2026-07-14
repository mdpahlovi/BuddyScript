import type { AxiosResponse } from '@/lib/axios'
import axios from '@/lib/axios'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { v4 as uuid } from 'uuid'
import type { Session } from './auth'
import type { LikeType } from './like'
import type { PostsData } from './post'
import { PostsKey } from './post'

export interface Comment {
    id: string
    postId: string
    userId: string
    parentId: string | null
    content: string | null
    image: string | null
    likeCount: number
    createdAt: string
    updatedAt: string
    user: {
        id: string
        firstName: string
        lastName: string
        image: string | null
    }
    replies: Comment[]
    ownLikeType: LikeType | null
}

export interface CommentLikeResult {
    likeCount: number
    userLikeType: LikeType | null
}

export interface CreateCommentPayload {
    content: string
    parentId?: string | null
}

type SessionUser = Session['user']

export const commentsKey = (postId: string) => ['comments', postId] as const

export type CommentsData = Awaited<ReturnType<typeof commentApi.list>>

export const commentApi = {
    list: (postId: string) => axios.get<AxiosResponse<Comment[]>>(`/post/${postId}/comment`),

    create: (postId: string, payload: CreateCommentPayload) => axios.post<AxiosResponse<Comment>>(`/post/${postId}/comment`, payload),

    update: (commentId: string, content: string) => axios.patch<AxiosResponse<Comment>>(`/post/comment/${commentId}`, { content }),

    remove: (commentId: string) => axios.delete<AxiosResponse<{ deletedCount: number }>>(`/post/comment/${commentId}`),

    react: (commentId: string, type: LikeType) => axios.post<AxiosResponse<CommentLikeResult>>(`/post/comment/${commentId}/like`, { type }),

    unreact: (commentId: string) => axios.delete<AxiosResponse<CommentLikeResult>>(`/post/comment/${commentId}/like`),
}

function subtreeIds(comment: Comment): string[] {
    return [comment.id, ...comment.replies.flatMap(subtreeIds)]
}
function patchComment(tree: Comment[], id: string, patch: (c: Comment) => Comment): Comment[] {
    return tree.map((c) => {
        if (c.id === id) return patch(c)
        if (c.replies.length) return { ...c, replies: patchComment(c.replies, id, patch) }
        return c
    })
}

function removeComment(tree: Comment[], id: string): Comment[] {
    return tree.filter((c) => c.id !== id).map((c) => (c.replies.length ? { ...c, replies: removeComment(c.replies, id) } : c))
}
function findComment(tree: Comment[], id: string): Comment | undefined {
    for (const c of tree) {
        if (c.id === id) return c
        const nested = findComment(c.replies, id)
        if (nested) return nested
    }
    return undefined
}

function insertComment(tree: Comment[], created: Comment): Comment[] {
    if (!created.parentId) return [...tree, created]
    return tree.map((c) =>
        c.id === created.parentId
            ? { ...c, replies: [...c.replies, created] }
            : c.replies.length
              ? { ...c, replies: insertComment(c.replies, created) }
              : c,
    )
}

function bumpPostCommentCount(queryClient: ReturnType<typeof useQueryClient>, postId: string, delta: number) {
    queryClient.setQueryData<PostsData>(PostsKey, (prev) => {
        if (!prev) return prev
        return {
            ...prev,
            pages: prev.pages.map((page) => ({
                ...page,
                data: {
                    ...page.data,
                    data: page.data.data.map((p) => (p.id === postId ? { ...p, commentCount: Math.max(0, p.commentCount + delta) } : p)),
                },
            })),
        }
    })
}

export function useComments(postId: string, enabled = true) {
    return useQuery({
        queryKey: commentsKey(postId),
        queryFn: () => commentApi.list(postId),
        enabled,
    })
}

export function useCreateComment(postId: string, user: SessionUser) {
    const queryClient = useQueryClient()
    const key = commentsKey(postId)

    return useMutation({
        mutationFn: (payload: CreateCommentPayload) => commentApi.create(postId, payload),
        onMutate: async (payload) => {
            await queryClient.cancelQueries({ queryKey: key })
            const prev = queryClient.getQueryData<CommentsData>(key)

            const optimistic: Comment = {
                id: uuid(),
                postId: postId,
                userId: user.id,
                parentId: payload.parentId ?? null,
                content: payload.content,
                image: null,
                likeCount: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                user: { id: user.id, firstName: user.firstName, lastName: user.lastName, image: user.image },
                replies: [],
                ownLikeType: null,
            }

            queryClient.setQueryData<CommentsData>(key, (cur) => {
                if (!cur) return cur
                return {
                    ...cur,
                    data: { ...cur.data, data: insertComment(cur.data.data, optimistic) },
                }
            })
            bumpPostCommentCount(queryClient, postId, 1)

            return { prev }
        },
        onError: (_error, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData<CommentsData>(key, ctx.prev)
            bumpPostCommentCount(queryClient, postId, -1)
            toast.error('Failed to post comment')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: key })
            queryClient.invalidateQueries({ queryKey: PostsKey })
        },
    })
}

export function useUpdateComment(postId: string) {
    const queryClient = useQueryClient()
    const key = commentsKey(postId)

    return useMutation({
        mutationFn: ({ commentId, content }: { commentId: string; content: string }) => commentApi.update(commentId, content),
        onMutate: async ({ commentId, content }) => {
            await queryClient.cancelQueries({ queryKey: key })
            const prev = queryClient.getQueryData<CommentsData>(key)
            queryClient.setQueryData<CommentsData>(key, (cur) => {
                if (!cur) return cur
                return {
                    ...cur,
                    data: {
                        ...cur.data,
                        data: patchComment(cur.data.data, commentId, (c) => ({ ...c, content })),
                    },
                }
            })
            return { prev }
        },
        onError: (_error, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData<CommentsData>(key, ctx.prev)
            toast.error('Failed to update comment')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: key })
        },
    })
}

export function useDeleteComment(postId: string) {
    const queryClient = useQueryClient()
    const key = commentsKey(postId)

    return useMutation({
        mutationFn: (commentId: string) => commentApi.remove(commentId),
        onMutate: async (commentId) => {
            await queryClient.cancelQueries({ queryKey: key })
            const prev = queryClient.getQueryData<CommentsData>(key)
            const tree = prev?.data.data ?? []
            const target = findComment(tree, commentId)
            const removed = target ? subtreeIds(target).length : 1

            queryClient.setQueryData<CommentsData>(key, (cur) => {
                if (!cur) return cur
                return {
                    ...cur,
                    data: { ...cur.data, data: removeComment(cur.data.data, commentId) },
                }
            })
            bumpPostCommentCount(queryClient, postId, -removed)

            return { prev, removed }
        },
        onError: (_error, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData<CommentsData>(key, ctx.prev)
            if (ctx?.removed) bumpPostCommentCount(queryClient, postId, ctx.removed)
            toast.error('Failed to delete comment')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: key })
            queryClient.invalidateQueries({ queryKey: PostsKey })
        },
    })
}

export function useCommentLike(postId: string, comment: Comment) {
    const queryClient = useQueryClient()
    const key = commentsKey(postId)

    const react = useMutation({
        mutationFn: (type: LikeType) => commentApi.react(comment.id, type),
        onMutate: async (type) => {
            await queryClient.cancelQueries({ queryKey: key })
            const prev = queryClient.getQueryData<CommentsData>(key)
            const prevType = comment.ownLikeType ?? null

            queryClient.setQueryData<CommentsData>(key, (cur) => {
                if (!cur) return cur
                return {
                    ...cur,
                    data: {
                        ...cur.data,
                        data: patchComment(cur.data.data, comment.id, (c) => ({
                            ...c,
                            ownLikeType: type,
                            likeCount: prevType ? c.likeCount : c.likeCount + 1,
                        })),
                    },
                }
            })
            return { prev }
        },
        onError: (_error, _type, ctx) => {
            if (ctx?.prev) queryClient.setQueryData<CommentsData>(key, ctx.prev)
            toast.error('Failed to react')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: key })
        },
    })

    const unreact = useMutation({
        mutationFn: () => commentApi.unreact(comment.id),
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: key })
            const prev = queryClient.getQueryData<CommentsData>(key)

            queryClient.setQueryData<CommentsData>(key, (cur) => {
                if (!cur) return cur
                return {
                    ...cur,
                    data: {
                        ...cur.data,
                        data: patchComment(cur.data.data, comment.id, (c) => ({
                            ...c,
                            ownLikeType: null,
                            likeCount: Math.max(0, c.likeCount - 1),
                        })),
                    },
                }
            })
            return { prev }
        },
        onError: (_error, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData<CommentsData>(key, ctx.prev)
            toast.error('Failed to remove reaction')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: key })
        },
    })

    return {
        react,
        unreact,
        isPending: react.isPending || unreact.isPending,
    }
}

import type { AxiosResponse } from '@/lib/axios'
import axios from '@/lib/axios'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import type { Session } from './auth'
import type { Post, PostsData } from './post'
import { PostsKey } from './post'

export type LikeType = 'LIKE' | 'LOVE' | 'HAHA' | 'WOW' | 'SAD' | 'ANGRY'

export interface Like {
    userId: string
    postId: string
    type: LikeType
    createdAt: string
    user: {
        id: string
        firstName: string
        lastName: string
        image: string | null
    }
}

export interface LikeResult {
    likeCount: number
    userLikeType: LikeType | null
}

export const likeApi = {
    react: (postId: string, type: LikeType) => axios.post<AxiosResponse<LikeResult>>(`/post/${postId}/like`, { type }),

    unreact: (postId: string) => axios.delete<AxiosResponse<LikeResult>>(`/post/${postId}/like`),

    listLikers: (postId: string) => axios.get<AxiosResponse<Like[]>>(`/post/${postId}/likes`),
}

type SessionUser = Session['user']

function applyReact(post: Post, type: LikeType, user: SessionUser): Post {
    const prevType = post.userLikeType ?? null
    const recent = [...(post.likes ?? [])]

    if (prevType) {
        return {
            ...post,
            userLikeType: type,
            likes: recent.map((l) => (l.user.id === user.id ? { ...l, type } : l)),
        }
    }

    const newLike: Like = {
        userId: user.id,
        postId: post.id,
        type,
        createdAt: new Date().toISOString(),
        user: { id: user.id, firstName: user.firstName, lastName: user.lastName, image: user.image },
    }

    return {
        ...post,
        likeCount: post.likeCount + 1,
        userLikeType: type,
        likes: [newLike, ...recent].slice(0, 3),
    }
}

function applyUnreact(post: Post, user: SessionUser): Post {
    const remaining = (post.likes ?? []).filter((l) => l.user.id !== user.id)
    return {
        ...post,
        likeCount: Math.max(0, post.likeCount - 1),
        userLikeType: null,
        likes: remaining,
    }
}

function updatePostInCache(queryClient: ReturnType<typeof useQueryClient>, postId: string, updater: (post: Post) => Post) {
    queryClient.setQueryData<PostsData>(PostsKey, (prev) => {
        if (!prev) return prev
        return {
            ...prev,
            pages: prev.pages.map((page) => ({
                ...page,
                data: {
                    ...page.data,
                    data: page.data.data.map((p) => (p.id === postId ? updater(p) : p)),
                },
            })),
        }
    })
}

export function usePostLike(post: Post, user: SessionUser) {
    const queryClient = useQueryClient()

    const react = useMutation({
        mutationFn: (type: LikeType) => likeApi.react(post.id, type),
        onMutate: async (type) => {
            await queryClient.cancelQueries({ queryKey: PostsKey })
            const prev = queryClient.getQueryData<PostsData>(PostsKey)
            if (prev) {
                updatePostInCache(queryClient, post.id, (p) => applyReact(p, type, user))
            }
            return { prev }
        },
        onError: (_error, _type, ctx) => {
            if (ctx?.prev) queryClient.setQueryData<PostsData>(PostsKey, ctx.prev)
            toast.error('Failed to react')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: PostsKey })
        },
    })

    const unreact = useMutation({
        mutationFn: () => likeApi.unreact(post.id),
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: PostsKey })
            const prev = queryClient.getQueryData<PostsData>(PostsKey)
            if (prev) {
                updatePostInCache(queryClient, post.id, (p) => applyUnreact(p, user))
            }
            return { prev }
        },
        onError: (_error, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData<PostsData>(PostsKey, ctx.prev)
            toast.error('Failed to remove reaction')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: PostsKey })
        },
    })

    return {
        react,
        unreact,
        isPending: react.isPending || unreact.isPending,
    }
}

export function usePostLikers(postId: string, enabled: boolean = true) {
    return useQuery({
        queryKey: ['posts', postId, 'likers'],
        queryFn: () => likeApi.listLikers(postId),
        enabled,
    })
}

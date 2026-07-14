import type { AxiosResponse } from '@/lib/axios'
import axios from '@/lib/axios'
import type { InfiniteData } from '@tanstack/react-query'
import type { Like, LikeType } from './like'

export type PostVisibility = 'PUBLIC' | 'PRIVATE'

export interface CreatePostPayload {
    content?: string
    visibility?: PostVisibility
    image?: File | null
}

export interface UpdatePostPayload {
    content?: string
    visibility?: PostVisibility
    image?: File | null
}

export interface Post {
    id: string
    userId: string
    content: string | null
    image: string | null
    visibility: PostVisibility
    likeCount: number
    commentCount: number
    createdAt: string
    updatedAt: string
    user: {
        id: string
        firstName: string
        lastName: string
        image: string | null
    }
    likes?: Like[]
    userLikeType?: LikeType | null
}

export const PostsKey = ['posts']

export type PostsPage = Awaited<ReturnType<typeof postApi.list>>
export type PostsData = InfiniteData<PostsPage, number>

export const postApi = {
    create: (payload: CreatePostPayload) => {
        const formData = new FormData()
        if (payload.content) {
            formData.append('content', payload.content)
        }
        if (payload.visibility) {
            formData.append('visibility', payload.visibility)
        }
        if (payload.image) {
            formData.append('image', payload.image)
        }

        return axios.post<AxiosResponse<Post>>('/post', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
    },

    list: (query?: { page?: number; limit?: number }) => axios.get<AxiosResponse<Post[], true>>('/post', { params: query }),

    update: (postId: string, payload: UpdatePostPayload) => {
        const formData = new FormData()
        if (payload.content !== undefined) {
            formData.append('content', payload.content)
        }
        if (payload.visibility) {
            formData.append('visibility', payload.visibility)
        }
        if (payload.image) {
            formData.append('image', payload.image)
        }

        return axios.patch<AxiosResponse<Post>>(`/post/${postId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
    },

    remove: (postId: string) => axios.delete<AxiosResponse<{ id: string }>>(`/post/${postId}`),
}

import type { AxiosResponse } from '@/lib/axios'
import axios from '@/lib/axios'

export interface CreatePostPayload {
    content?: string
    visibility?: 'PUBLIC' | 'PRIVATE'
    image?: File | null
}

export interface Post {
    id: string
    userId: string
    content: string | null
    image: string | null
    visibility: 'PUBLIC' | 'PRIVATE'
    likeCount: number
    commentCount: number
    createdAt: string
    updatedAt: string
    user: {
        id: string
        firstName: string
        lastName: string
        image: string
    }
    likes: {
        userId: string
        postId: string
        type: 'LIKE' | 'LOVE' | 'HAHA' | 'WOW' | 'SAD' | 'ANGRY'
        createdAt: string
        user: {
            id: string
            firstName: string
            lastName: string
            image: string
        }
    }[]
}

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
}

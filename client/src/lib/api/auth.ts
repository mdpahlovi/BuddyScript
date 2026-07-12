import type { AxiosResponse } from '@/lib/axios'
import axios from '@/lib/axios'

export const SessionKey = ['session']

export interface Session {
    user: {
        id: string
        firstName: string
        lastName: string
        email: string
        image: string | null
    }
    session: {
        id: string
        expiresAt: string
    }
}

export interface SignInPayload {
    email: string
    password: string
    rememberMe: boolean
}

export interface SignupPayload {
    firstName: string
    lastName: string
    email: string
    password: string
}

export const authApi = {
    signIn: (payload: SignInPayload) => axios.post<AxiosResponse<Session>>('/auth/sign-in', payload),

    signUp: (payload: SignupPayload) => axios.post<AxiosResponse<Session['user']>>('/auth/sign-up', payload),

    signOut: () => axios.post('/auth/sign-out'),

    getSession: () => axios.get<AxiosResponse<Session>>('/auth/session'),
}

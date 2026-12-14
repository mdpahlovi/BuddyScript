import axios from 'axios'

declare global {
    interface Window {
        __env__?: { VITE_APP_SERVER?: string }
    }
}

const BASE_URL = window.__env__?.VITE_APP_SERVER || import.meta.env.VITE_APP_SERVER
const baseAxios = axios.create({ baseURL: `${BASE_URL}/api/v1`, withCredentials: true })

export type ErrorResponse = { status: number; message: string }
export type AxiosResponse<T, TWithMeta extends boolean = false> = TWithMeta extends true
    ? {
          status: number
          message: string
          data: T
          meta: {
              total: number
              page: number
              limit: number
              totalPages: number
          }
      }
    : {
          status: number
          message: string
          data: T
      }

baseAxios.interceptors.response.use(
    function (res) {
        return res
    },
    function (error) {
        const status = error?.response?.status || 500
        const message = error?.response?.data?.message || error?.message || 'Something went wrong...'

        return Promise.reject({ status, message })
    },
)

export default baseAxios

import { authApi, SessionKey } from '@/lib/api'
import { queryClient } from '@/main'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/__main')({
    beforeLoad: async () => {
        const session = await queryClient.ensureQueryData({
            queryKey: SessionKey,
            queryFn: () => authApi.getSession().catch(() => null),
        })

        if (!session) {
            throw redirect({ to: '/login' })
        }

        return session.data.data
    },
    component: RouteComponent,
})

function RouteComponent() {
    return <div>Hello "/__main"!</div>
}

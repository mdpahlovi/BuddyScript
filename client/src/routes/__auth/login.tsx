import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/__auth/login')({
    component: RouteComponent,
})

function RouteComponent() {
    return <div>Hello "/__auth/login"!</div>
}

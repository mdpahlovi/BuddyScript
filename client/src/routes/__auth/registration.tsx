import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/__auth/registration')({
    component: RouteComponent,
})

function RouteComponent() {
    return <div>Hello "/__auth/registration"!</div>
}

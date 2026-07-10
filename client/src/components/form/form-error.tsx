import { useMemo } from 'react'

export function FormError({
    className,
    children,
    errors,
    ...props
}: React.ComponentProps<'div'> & {
    errors?: Array<{ message?: string } | undefined>
}) {
    const content = useMemo(() => {
        if (children) {
            return children
        }

        if (!errors?.length) {
            return null
        }

        const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()]

        if (uniqueErrors?.length == 1) {
            return uniqueErrors[0]?.message
        }

        return <ul>{uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}</ul>
    }, [children, errors])

    if (!content) {
        return null
    }

    return <div className="_social_login_input_error _mar_t4">{content}</div>
}

import { useFieldContext } from './form-context'

type FormCheckProps = Omit<React.ComponentProps<'input'>, 'type'> & {
    label: string
}

export function FormCheck({ label, ...props }: FormCheckProps) {
    const field = useFieldContext<boolean>()
    const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

    return (
        <div className="form-check _social_login_form_check">
            <input
                id={field.name}
                type="radio"
                name={field.name}
                checked={field.state.value}
                onChange={(e) => field.handleChange(e.target.checked)}
                className="form-check-input _social_login_form_check_input"
                {...props}
            />
            <label htmlFor={field.name} className="form-check-label _social_login_form_check_label">
                {label}
            </label>
        </div>
    )
}

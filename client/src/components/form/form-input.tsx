import { useFieldContext } from './form-context'
import { FormError } from './form-error'

type FormInputProps = React.ComponentProps<'input'> & {
    label: string
}

export function FormInput({ type = 'text', label, ...props }: FormInputProps) {
    const field = useFieldContext<string>()
    const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

    return (
        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
            <div className="_social_login_form_input _mar_b14">
                <label htmlFor={field.name} className="_social_login_label _mar_b8">
                    {label}
                </label>
                <input
                    id={field.name}
                    type={type}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="form-control _social_login_input"
                    {...props}
                />
                {isInvalid && <FormError errors={field.state.meta.errors} />}
            </div>
        </div>
    )
}

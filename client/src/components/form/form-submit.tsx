import { useFormContext } from './form-context'

export function FormSubmit({ label }: { label: (loading: boolean) => string }) {
    const form = useFormContext()

    return (
        <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
            {([canSubmit, isSubmitting]) => (
                <div className="col-lg-12 col-md-12 col-xl-12 col-sm-12">
                    <div className="_social_login_form_btn _mar_t40 _mar_b60">
                        <button type="submit" className="_social_login_form_btn_link _btn1" disabled={!canSubmit}>
                            {label(isSubmitting)}
                        </button>
                    </div>
                </div>
            )}
        </form.Subscribe>
    )
}

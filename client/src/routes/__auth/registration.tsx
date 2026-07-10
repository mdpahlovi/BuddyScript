import { useAppForm } from '@/components/form/form-context'
import { createFileRoute, Link } from '@tanstack/react-router'
import { z } from 'zod'

export const Route = createFileRoute('/__auth/registration')({
    component: RouteComponent,
})

const registrationSchema = z
    .object({
        email: z.email('Enter your email address'),
        password: z.string().min(6, 'Password must be at least 6 characters').max(32, 'Password must be at most 32 characters'),
        confirmPassword: z.string(),
        terms: z.boolean(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords should be match',
        path: ['confirmPassword'],
    })

function RouteComponent() {
    const form = useAppForm({
        defaultValues: {
            email: '',
            password: '',
            confirmPassword: '',
            terms: true,
        },
        validators: {
            onChange: registrationSchema,
        },
        onSubmit: async ({ value }) => {
            console.log(value)
        },
    })

    return (
        <section className="_social_registration_wrapper _layout_main_wrapper">
            <div className="_shape_one">
                <img src="assets/images/shape1.svg" alt="" className="_shape_img" />
                <img src="assets/images/dark_shape.svg" alt="" className="_dark_shape" />
            </div>
            <div className="_shape_two">
                <img src="assets/images/shape2.svg" alt="" className="_shape_img" />
                <img src="assets/images/dark_shape1.svg" alt="" className="_dark_shape _dark_shape_opacity" />
            </div>
            <div className="_shape_three">
                <img src="assets/images/shape3.svg" alt="" className="_shape_img" />
                <img src="assets/images/dark_shape2.svg" alt="" className="_dark_shape _dark_shape_opacity" />
            </div>
            <div className="_social_registration_wrap">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-xl-8 col-lg-8 col-md-12 col-sm-12">
                            <div className="_social_registration_right">
                                <div className="_social_registration_right_image">
                                    <img src="assets/images/registration.png" alt="Image" />
                                </div>
                                <div className="_social_registration_right_image_dark">
                                    <img src="assets/images/registration1.png" alt="Image" />
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-4 col-lg-4 col-md-12 col-sm-12">
                            <div className="_social_registration_content">
                                <div className="_social_registration_right_logo _mar_b28">
                                    <img src="assets/images/logo.svg" alt="Image" className="_right_logo" />
                                </div>
                                <p className="_social_registration_content_para _mar_b8">Get Started Now</p>
                                <h4 className="_social_registration_content_title _titl4 _mar_b50">Registration</h4>
                                <button type="button" className="_social_registration_content_btn _mar_b40">
                                    <img src="assets/images/google.svg" alt="Image" className="_google_img" />{' '}
                                    <span>Register with google</span>
                                </button>
                                <div className="_social_registration_content_bottom_txt _mar_b40">
                                    {' '}
                                    <span>Or</span>
                                </div>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault()
                                        form.handleSubmit()
                                    }}
                                    className="_social_registration_form"
                                >
                                    <div className="row">
                                        <form.AppField name="email">
                                            {(field) => <field.FormInput type="email" label="Email" placeholder="Enter your email" />}
                                        </form.AppField>
                                        <form.AppField name="password">
                                            {(field) => (
                                                <field.FormInput type="password" label="Password" placeholder="Enter your password" />
                                            )}
                                        </form.AppField>
                                        <form.AppField name="confirmPassword">
                                            {(field) => (
                                                <field.FormInput
                                                    type="password"
                                                    label="Repeat Password"
                                                    placeholder="Re-enter your password"
                                                />
                                            )}
                                        </form.AppField>
                                    </div>
                                    <div className="row">
                                        <div className="col-lg-12 col-md-12 col-xl-12 col-sm-12">
                                            <form.AppField name="terms">
                                                {(field) => <field.FormCheck label="I agree to terms & conditions" />}
                                            </form.AppField>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <form.AppForm>
                                            <form.FormSubmit label={(loading) => (loading ? 'Registering...' : 'Registration')} />
                                        </form.AppForm>
                                    </div>
                                </form>
                                <div className="row">
                                    <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                        <div className="_social_registration_bottom_txt">
                                            <p className="_social_registration_bottom_txt_para">
                                                Already have an account? <Link to="/login">Login</Link>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

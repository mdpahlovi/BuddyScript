import { useAppForm } from '@/components/form/form-context'
import { createFileRoute, Link } from '@tanstack/react-router'
import { z } from 'zod'

export const Route = createFileRoute('/__auth/login')({
    component: RouteComponent,
})

const loginSchema = z.object({
    email: z.email('Enter your email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(32, 'Password must be at most 32 characters'),
    rememberMe: z.boolean(),
})

function RouteComponent() {
    const form = useAppForm({
        defaultValues: {
            email: '',
            password: '',
            rememberMe: true,
        },
        validators: {
            onChange: loginSchema,
        },
        onSubmit: async ({ value }) => {
            console.log(value)
        },
    })

    return (
        <section className="_social_login_wrapper _layout_main_wrapper">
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
            <div className="_social_login_wrap">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-xl-8 col-lg-8 col-md-12 col-sm-12">
                            <div className="_social_login_left">
                                <div className="_social_login_left_image">
                                    <img src="assets/images/login.png" alt="Image" className="_left_img" />
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-4 col-lg-4 col-md-12 col-sm-12">
                            <div className="_social_login_content">
                                <div className="_social_login_left_logo _mar_b28">
                                    <img src="assets/images/logo.svg" alt="Image" className="_left_logo" />
                                </div>
                                <p className="_social_login_content_para _mar_b8">Welcome back</p>
                                <h4 className="_social_login_content_title _titl4 _mar_b50">Login to your account</h4>
                                <button type="button" className="_social_login_content_btn _mar_b40">
                                    <img src="assets/images/google.svg" alt="Image" className="_google_img" />
                                    <span>Or sign-in with google</span>
                                </button>
                                <div className="_social_login_content_bottom_txt _mar_b40">
                                    <span>Or</span>
                                </div>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault()
                                        form.handleSubmit()
                                    }}
                                    className="_social_login_form"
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
                                    </div>
                                    <div className="row">
                                        <div className="col-lg-6 col-xl-6 col-md-6 col-sm-12">
                                            <form.AppField name="rememberMe">
                                                {(field) => <field.FormCheck label="Remember me" />}
                                            </form.AppField>
                                        </div>
                                        <div className="col-lg-6 col-xl-6 col-md-6 col-sm-12">
                                            <div className="_social_login_form_left">
                                                <p className="_social_login_form_left_para">Forgot password?</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <form.AppForm>
                                            <form.FormSubmit label={(loading) => (loading ? 'Logging in...' : 'Login now')} />
                                        </form.AppForm>
                                    </div>
                                </form>
                                <div className="row">
                                    <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                        <div className="_social_login_bottom_txt">
                                            <p className="_social_login_bottom_txt_para">
                                                Don't have an account? <Link to="/registration">Create New Account</Link>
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

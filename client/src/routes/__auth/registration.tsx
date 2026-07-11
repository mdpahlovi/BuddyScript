import { useAppForm } from '@/components/form/form-context'
import type { SignupPayload } from '@/lib/api'
import { authApi, SessionKey } from '@/lib/api'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { toast } from 'react-toastify'
import { z } from 'zod'

export const Route = createFileRoute('/__auth/registration')({
    component: RouteComponent,
})

const registrationSchema = z
    .object({
        firstName: z.string().min(2, 'Enter your first name'),
        lastName: z.string().min(2, 'Enter your last name'),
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
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const signUp = useMutation({
        mutationFn: (payload: SignupPayload) => authApi.signUp(payload),
        onSuccess: (result) => {
            queryClient.setQueryData(SessionKey, result.data.data)
            navigate({ to: '/' })
        },
        onError: (error) => toast.error(error.message),
    })

    const form = useAppForm({
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            confirmPassword: '',
            terms: true,
        },
        validators: {
            onChange: registrationSchema,
        },
        onSubmit: async ({ value }) => {
            await signUp.mutateAsync({
                firstName: value.firstName,
                lastName: value.lastName,
                email: value.email,
                password: value.password,
            })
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
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <form.AppField name="firstName">
                                                {(field) => (
                                                    <field.FormInput type="text" label="First Name" placeholder="Enter your first name" />
                                                )}
                                            </form.AppField>
                                        </div>
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <form.AppField name="lastName">
                                                {(field) => (
                                                    <field.FormInput type="text" label="Last Name" placeholder="Enter your last name" />
                                                )}
                                            </form.AppField>
                                        </div>
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <form.AppField name="email">
                                                {(field) => <field.FormInput type="email" label="Email" placeholder="Enter your email" />}
                                            </form.AppField>
                                        </div>
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <form.AppField name="password">
                                                {(field) => (
                                                    <field.FormInput type="password" label="Password" placeholder="Enter your password" />
                                                )}
                                            </form.AppField>
                                        </div>
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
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
                                    </div>
                                    <div className="row">
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <form.AppField name="terms">
                                                {(field) => <field.FormCheck label="I agree to terms & conditions" />}
                                            </form.AppField>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                                            <form.AppForm>
                                                <form.FormSubmit label={(loading) => (loading ? 'Registering...' : 'Registration')} />
                                            </form.AppForm>
                                        </div>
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

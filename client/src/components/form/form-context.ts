import { createFormHook, createFormHookContexts } from '@tanstack/react-form'
import { FormCheck } from './form-check'
import { FormInput } from './form-input'
import { FormSubmit } from './form-submit'

export const { fieldContext, formContext, useFormContext, useFieldContext } = createFormHookContexts()

export const { useAppForm } = createFormHook({
    fieldContext,
    formContext,
    fieldComponents: {
        FormCheck,
        FormInput,
    },
    formComponents: {
        FormSubmit,
    },
})

import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useInterval } from 'usehooks-ts'

import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '#/components/ui/form'
import { Input } from '#/components/ui/input'
import { APP_NAME } from '#/constants/branding'
import { OTP_LENGTH } from '#/lib/auth'
import { useZodForm } from '#/lib/form'
import { safeCallbackUrl } from '#/lib/url'
import { emailSignInSchema, emailVerifyOtpSchema } from '#/schemas/auth'
import { login, verifyOtp } from '#/server/auth'

const RESEND_DELAY_SECONDS = 60

type OtpStep = { email: string; otpPrefix: string }

/** Two-step email OTP sign-in: enter email, then enter the emailed OTP. */
export const SignInForm = ({ callbackUrl }: { callbackUrl?: string }) => {
  const [step, setStep] = useState<OtpStep>()

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-[1.75rem] font-semibold leading-9 tracking-[-0.019em] text-primary">
        {APP_NAME}
      </h1>
      {step ? (
        <OtpInput
          step={step}
          callbackUrl={callbackUrl}
          onStepChange={setStep}
          onBack={() => setStep(undefined)}
        />
      ) : (
        <EmailInput onSuccess={setStep} />
      )}
    </div>
  )
}

const EmailInput = ({ onSuccess }: { onSuccess: (step: OtpStep) => void }) => {
  const form = useZodForm({
    schema: emailSignInSchema,
    defaultValues: { email: '' },
  })
  const loginMutation = useMutation({
    mutationFn: (email: string) => login({ data: { email } }),
    onSuccess,
    onError: (error) => form.setError('email', { message: error.message }),
  })

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(({ email }) => loginMutation.mutate(email))}
        noValidate
        className="flex flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Log in with a .gov.sg or whitelisted email address
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. jane@open.gov.sg"
                  autoFocus
                  disabled={loginMutation.isPending}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? 'Sending…' : 'Get OTP'}
        </Button>
      </form>
    </Form>
  )
}

const OtpInput = ({
  step,
  callbackUrl,
  onStepChange,
  onBack,
}: {
  step: OtpStep
  callbackUrl?: string
  onStepChange: (step: OtpStep) => void
  onBack: () => void
}) => {
  const router = useRouter()
  const [timer, setTimer] = useState(RESEND_DELAY_SECONDS)
  const [showDelayMessage, setShowDelayMessage] = useState(false)

  useInterval(() => setTimer((t) => t - 1), timer > 0 ? 1000 : null)
  useInterval(() => setShowDelayMessage(true), showDelayMessage ? null : 15000)

  const form = useZodForm({
    schema: emailVerifyOtpSchema,
    defaultValues: { email: step.email, token: '' },
  })

  const verifyMutation = useMutation({
    mutationFn: (token: string) =>
      verifyOtp({ data: { email: step.email, token } }),
    onSuccess: async () => {
      await router.invalidate()
      await router.navigate({ href: safeCallbackUrl(callbackUrl) })
    },
    onError: (error) => {
      switch (error.message) {
        case 'Token is invalid or has expired':
          form.setError('token', {
            message:
              'This OTP is invalid or has expired, click resend OTP to get a new one',
          })
          break
        case 'Too many attempts':
          form.setError('token', {
            message:
              'You have attempted the wrong OTP too many times, click resend OTP to get a new one',
          })
          break
        default:
          form.setError('token', { message: error.message })
      }
    },
  })

  const resendMutation = useMutation({
    mutationFn: () => login({ data: { email: step.email } }),
    onSuccess: ({ email, otpPrefix }) => {
      onStepChange({ email, otpPrefix })
      form.resetField('token')
      form.setFocus('token')
      setTimer(RESEND_DELAY_SECONDS)
    },
    onError: (error) => form.setError('token', { message: error.message }),
  })

  const verifying = verifyMutation.isPending || verifyMutation.isSuccess

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(({ token }) =>
          verifyMutation.mutate(token),
        )}
        className="flex flex-col gap-4"
      >
        <Button
          type="button"
          variant="link"
          size="sm"
          className="w-fit px-0"
          onClick={onBack}
        >
          Back
        </Button>
        <FormField
          control={form.control}
          name="token"
          render={({ field: { onChange, value, ...field } }) => (
            <FormItem>
              <FormLabel>Enter the OTP sent to {step.email}</FormLabel>
              <FormControl>
                <div className="flex overflow-hidden rounded-md border border-input focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                  <span className="flex items-center border-r border-input bg-muted px-3 text-sm text-muted-foreground">
                    {step.otpPrefix}-
                  </span>
                  <input
                    autoFocus
                    autoCapitalize="characters"
                    autoCorrect="off"
                    autoComplete="one-time-code"
                    placeholder="ABC123"
                    maxLength={OTP_LENGTH}
                    disabled={verifying}
                    className="flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    {...field}
                    value={value}
                    onChange={(e) => onChange(e.target.value.toUpperCase())}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={verifying}>
          {verifying ? 'Signing in…' : 'Sign in'}
        </Button>
        {showDelayMessage && (
          <Alert>
            <AlertDescription>
              OTP might be delayed due to government email traffic. Try again
              later.
            </AlertDescription>
          </Alert>
        )}
        <Button
          type="button"
          variant="link"
          size="sm"
          className="self-end px-0"
          onClick={() => resendMutation.mutate()}
          disabled={timer > 0 || verifying || resendMutation.isPending}
        >
          {resendMutation.isPending && (
            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
          )}
          Resend OTP{timer > 0 && ` in ${timer}s`}
        </Button>
      </form>
    </Form>
  )
}

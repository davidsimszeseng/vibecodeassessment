import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useForm, type Resolver } from 'react-hook-form'

import { DocumentsSection } from '#/components/apps/DocumentsSection'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '#/components/ui/form'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import {
  AUDIENCE_LABELS,
  AUDIENCES,
  DATA_CLASSIFICATION_LABELS,
  DATA_CLASSIFICATIONS,
  DATA_TYPES,
  USER_BANDS,
} from '#/constants/assessment'
import { OFFICER_SUBMISSION_SURVEY_ID } from '#/constants/surveys'
import { useTrackUserEvent } from '#/hooks/useTrackUserEvent'
import { showUserSurvey } from '#/lib/showUserSurvey'
import {
  ABOVE_RESTRICTED_MESSAGE,
  submittableRegistrationSchema,
  type DraftRegistrationDetails,
} from '#/schemas/registration'
import { saveAppDraft, submitAppForReview } from '#/server/apps'
import type { DocumentMeta } from '#/types/apps'

interface RegistrationFormProps {
  app?: { id: string; round: number; details: DraftRegistrationDetails }
  documents: DocumentMeta[]
  defaultEmail: string
  itFeedback?: string
  justSaved?: boolean
}

const radioClass = 'size-4 accent-primary'

export function RegistrationForm({
  app,
  documents,
  defaultEmail,
  itFeedback,
  justSaved,
}: RegistrationFormProps) {
  const router = useRouter()
  const trackUserEvent = useTrackUserEvent()
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState(
    justSaved ? 'Draft saved. You can now upload documents.' : undefined,
  )
  const [busy, setBusy] = useState<'save' | 'submit'>()
  const startedTracked = useRef(false)

  const form = useForm<DraftRegistrationDetails>({
    resolver: zodResolver(
      submittableRegistrationSchema,
    ) as unknown as Resolver<DraftRegistrationDetails>,
    defaultValues: app?.details ?? {
      name: '',
      purpose: '',
      department: '',
      contactOfficer: '',
      contactEmail: defaultEmail,
      appLink: '',
      dataClassification: '',
      dataTypes: [],
      thirdPartyServices: '',
      audience: '',
      userBand: '',
    },
  })
  const classification = form.watch('dataClassification')

  useEffect(() => {
    if (app || startedTracked.current) return
    startedTracked.current = true
    trackUserEvent('registration_started')
  }, [app, trackUserEvent])

  const saveDraft = async (): Promise<string> => {
    const { id } = await saveAppDraft({
      data: { id: app?.id, details: form.getValues() },
    })
    return id
  }

  const handleSave = async () => {
    setError(undefined)
    setNotice(undefined)
    setBusy('save')
    try {
      const id = await saveDraft()
      if (app) {
        setNotice('Draft saved.')
        await router.invalidate()
      } else {
        await router.navigate({
          to: '/apps/$appId/edit',
          params: { appId: id },
          search: { saved: true },
        })
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the draft.')
    } finally {
      setBusy(undefined)
    }
  }

  const handleSubmit = form.handleSubmit(async () => {
    setError(undefined)
    setNotice(undefined)
    setBusy('submit')
    try {
      const id = await saveDraft()
      const result = await submitAppForReview({ data: { id } })
      if (result.roundNumber > 1) {
        trackUserEvent('registration_resubmitted', {
          round: result.roundNumber,
        })
      } else {
        trackUserEvent('registration_submitted')
      }
      showUserSurvey(OFFICER_SUBMISSION_SURVEY_ID)
      await router.navigate({
        to: '/apps/$appId',
        params: { appId: id },
        search: { emailFailed: result.emailFailed || undefined },
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not submit the app.')
    } finally {
      setBusy(undefined)
    }
  })

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {itFeedback && (
          <Alert>
            <AlertDescription>
              <p className="font-medium">IT has asked for changes:</p>
              <p className="mt-1 whitespace-pre-wrap">{itFeedback}</p>
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>About the app</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>App name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="purpose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Purpose: what does the app do, and for whom?
                  </FormLabel>
                  <FormControl>
                    <Textarea rows={4} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Owning department</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contactOfficer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact officer</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="appLink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Link to the app or its code</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://"
                        inputMode="url"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data and users</CardTitle>
            <CardDescription>
              IT uses this to judge the risk of the app.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="dataClassification"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Highest data classification the app handles
                  </FormLabel>
                  <div className="space-y-2" role="radiogroup">
                    {DATA_CLASSIFICATIONS.map((value) => (
                      <label
                        key={value}
                        className="flex items-center gap-2 text-sm"
                      >
                        <input
                          type="radio"
                          className={radioClass}
                          checked={field.value === value}
                          onChange={() => field.onChange(value)}
                        />
                        {DATA_CLASSIFICATION_LABELS[value]}
                      </label>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            {classification === 'above_restricted' && (
              <Alert variant="destructive">
                <AlertDescription>{ABOVE_RESTRICTED_MESSAGE}</AlertDescription>
              </Alert>
            )}
            <FormField
              control={form.control}
              name="dataTypes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Types of data the app collects or stores
                  </FormLabel>
                  <div className="space-y-2">
                    {DATA_TYPES.map((value) => (
                      <label
                        key={value}
                        className="flex items-center gap-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          className={radioClass}
                          checked={field.value.includes(value)}
                          onChange={(e) =>
                            field.onChange(
                              e.target.checked
                                ? [...field.value, value]
                                : field.value.filter((v) => v !== value),
                            )
                          }
                        />
                        {value}
                      </label>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="thirdPartyServices"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Third-party services or APIs used, and the data sent to them
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder='Write "None" if there are none'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="audience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Intended users</FormLabel>
                    <div className="space-y-2" role="radiogroup">
                      {AUDIENCES.map((value) => (
                        <label
                          key={value}
                          className="flex items-center gap-2 text-sm"
                        >
                          <input
                            type="radio"
                            className={radioClass}
                            checked={field.value === value}
                            onChange={() => field.onChange(value)}
                          />
                          {AUDIENCE_LABELS[value]}
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="userBand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expected number of users</FormLabel>
                    <div className="space-y-2" role="radiogroup">
                      {USER_BANDS.map((value) => (
                        <label
                          key={value}
                          className="flex items-center gap-2 text-sm"
                        >
                          <input
                            type="radio"
                            className={radioClass}
                            checked={field.value === value}
                            onChange={() => field.onChange(value)}
                          />
                          {value}
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Supporting documents</CardTitle>
            <CardDescription>
              Optional, e.g. architecture diagrams or test results.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DocumentsSection appId={app?.id} documents={documents} editable />
          </CardContent>
        </Card>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {notice && (
          <Alert>
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy !== undefined}>
            {busy === 'submit' && <Loader2 className="animate-spin" />}
            {app && app.round > 0
              ? 'Resubmit for assessment'
              : 'Submit for assessment'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy !== undefined}
            onClick={() => void handleSave()}
          >
            {busy === 'save' && <Loader2 className="animate-spin" />}
            Save draft
          </Button>
        </div>
      </form>
    </Form>
  )
}

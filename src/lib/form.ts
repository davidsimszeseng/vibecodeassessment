import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type Resolver, type UseFormProps } from 'react-hook-form'
import { type z } from 'zod'

/** `useForm` wired to a zod object schema (input and output types must match). */
export const useZodForm = <TSchema extends z.ZodObject>({
  schema,
  ...props
}: Omit<UseFormProps<z.infer<TSchema>>, 'resolver'> & { schema: TSchema }) =>
  useForm<z.infer<TSchema>>({
    ...props,
    resolver: zodResolver(schema) as unknown as Resolver<z.infer<TSchema>>,
  })

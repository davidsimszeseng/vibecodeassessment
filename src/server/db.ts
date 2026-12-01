import '#/models' // registers all models
import { getAllModels } from '#/lib/dynamodb'

let ready: Promise<void> | undefined

/**
 * Creates any missing tables once per server process. Await before querying.
 * A failure (e.g. DynamoDB local not running) is thrown and retried on the
 * next call, rather than cached.
 */
export const ensureDatabase = (): Promise<void> =>
  (ready ??= Promise.all(
    getAllModels().map((model) => model.createTableIfNotExists()),
  ).then(
    () => undefined,
    (cause) => {
      ready = undefined
      throw new Error(
        'Could not reach the database. For local development, start DynamoDB local with `npm run dev:ddb`.',
        { cause },
      )
    },
  ))

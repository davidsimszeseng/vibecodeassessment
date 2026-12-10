/**
 * Models exports - exporting a model here registers it, so its table gets
 * created by `initializeAllModels`.
 */

export { default as User } from './User'
export type { UserData } from './User'
export { default as VerificationToken } from './VerificationToken'
export { default as AppRegistration } from './AppRegistration'
export type { AppRegistrationData } from './AppRegistration'
export { default as SubmissionRound } from './SubmissionRound'
export type { SubmissionRoundData } from './SubmissionRound'
export { default as AppDocument } from './AppDocument'
export type { AppDocumentData } from './AppDocument'
// Example model for reference: uncomment to register its table.
// export { default as TodoItem } from './TodoItem'
// export type { TodoItemData } from './TodoItem'

// Re-export initialization functions for convenience
export {
  initializeAllModels,
  safeInitializeAllModels,
} from '#/lib/dynamodb/registry'

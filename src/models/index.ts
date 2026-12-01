/**
 * Models exports - exporting a model here registers it, so its table gets
 * created by `initializeAllModels`.
 */

export { default as User } from './User'
export type { UserData } from './User'
export { default as VerificationToken } from './VerificationToken'
// Example model for reference: uncomment to register its table.
// export { default as TodoItem } from './TodoItem'
// export type { TodoItemData } from './TodoItem'

// Re-export initialization functions for convenience
export {
  initializeAllModels,
  safeInitializeAllModels,
} from '#/lib/dynamodb/registry'

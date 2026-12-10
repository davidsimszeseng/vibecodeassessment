import {
  createModel,
  fieldMixins,
  optional,
  primaryKey,
  required,
  type ExtractType,
} from '#/lib/dynamodb'

const AppRegistrationSchema = {
  id: primaryKey(),
  ownerEmail: required(String),
  status: required(String),
  name: optional(String, ''),
  // JSON-encoded DraftRegistrationDetails (the model only supports flat fields).
  details: required(String),
  round: optional(Number, 0),
  firstSubmittedAt: optional(String, ''),
  lastSubmittedAt: optional(String, ''),
  decidedAt: optional(String, ''),
  ...fieldMixins.timestamps(),
}

const AppRegistration = createModel(AppRegistrationSchema, 'AppRegistration')

export default AppRegistration

export type AppRegistrationData = ExtractType<typeof AppRegistrationSchema>

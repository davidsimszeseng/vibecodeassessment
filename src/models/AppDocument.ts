import {
  createModel,
  fieldMixins,
  primaryKey,
  required,
  type ExtractType,
} from '#/lib/dynamodb'

const AppDocumentSchema = {
  id: primaryKey(),
  appId: required(String),
  fileName: required(String),
  size: required(Number),
  uploadedBy: required(String),
  // Base64 file content; kept <= 250 KB so the item stays under the 400 KB limit.
  dataBase64: required(String),
  ...fieldMixins.timestamps(),
}

const AppDocument = createModel(AppDocumentSchema, 'AppDocument')

export default AppDocument

export type AppDocumentData = ExtractType<typeof AppDocumentSchema>

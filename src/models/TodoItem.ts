import {
  createModel,
  fieldMixins,
  optional,
  primaryKey,
  required,
  type ExtractType,
} from '#/lib/dynamodb'

const TodoItemSchema = {
  id: primaryKey(),
  title: required(String),
  completed: optional(Boolean, false),
  ...fieldMixins.timestamps(),
}

const TodoItem = createModel(TodoItemSchema, 'TodoItems')

export default TodoItem

export type TodoItemData = ExtractType<typeof TodoItemSchema>

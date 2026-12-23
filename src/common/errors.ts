const MAX_MESSAGE_LENGTH = 500

export function errorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  return message.length > MAX_MESSAGE_LENGTH ? `${message.slice(0, MAX_MESSAGE_LENGTH)}…` : message
}

export function errorText(error: unknown): string {
  return error instanceof Error ? error.stack ?? error.message : String(error)
}

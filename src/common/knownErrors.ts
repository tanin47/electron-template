const KNOWN_ERRORS: RegExp[] = [
  /^Canceled$/,
]

export function isKnownError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return KNOWN_ERRORS.some((pattern) => pattern.test(message))
}

export type ErrorDetails = { error: string, code: string }

const NAME = /^[A-Za-z][A-Za-z0-9]{0,39}$/
const CODE = /^[A-Z0-9_]{1,40}$/

export function errorDetails(error: unknown): ErrorDetails {
  const name = error instanceof Error && NAME.test(error.name) ? error.name : 'unknown'
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined
  if ((typeof code === 'string' || typeof code === 'number') && CODE.test(String(code))) return { error: name, code: String(code) }
  return { error: name, code: 'none' }
}

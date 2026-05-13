/**
 * Result type for decoupling store actions from UI notifications.
 *
 * Store actions return Result<T, string> instead of calling notification directly.
 * Views/components decide how to present success/error to the user.
 */

export type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E }

/**
 * Helper to create a success Result.
 */
export function ok<T>(data: T): Result<T, never> {
  return { success: true, data }
}

/**
 * Helper to create a failure Result.
 */
export function err<E = string>(error: E): Result<never, E> {
  return { success: false, error }
}

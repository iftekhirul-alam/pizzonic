export const PASSWORD_MIN_LENGTH = 6

export const PASSWORD_HINT =
  "At least 6 characters, with 1 uppercase and 1 lowercase letter."

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/

/**
 * Validate client-side password complexity to match Better Auth server rules.
 */
export function validatePassword(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  }
  if (!PASSWORD_RULE.test(password)) {
    return "Password must include at least one uppercase and one lowercase letter."
  }
  return null
}

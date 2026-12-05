export function describeAuthError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/invalid-email/i.test(message)) {
    return "Enter a valid email address.";
  }
  if (/invalid-credential|wrong-password|user-not-found/i.test(message)) {
    return "Invalid email or password.";
  }
  if (/email-already-in-use/i.test(message)) {
    return "An account with this email already exists.";
  }
  if (/weak-password/i.test(message)) {
    return "Password must be at least 6 characters.";
  }
  if (/popup-closed-by-user/i.test(message)) {
    return "Sign-in window was closed before completing.";
  }
  return message;
}

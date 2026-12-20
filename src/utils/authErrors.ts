// Thrown when someone presses Google on the Login screen but never registered.
export const NO_ACCOUNT_ERROR = "no-account-found";

// Thrown when the current password typed on Change Password is wrong.
export const WRONG_CURRENT_PASSWORD_ERROR = "wrong-current-password";

// Turns technical errors from Supabase into short sentences a shopper can
// understand. Unknown errors get the fallback, so raw technical text is never shown.
export function getFriendlyAuthError(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : "";
  const text = message.toLowerCase();

  if (text.includes(WRONG_CURRENT_PASSWORD_ERROR)) {
    return "Your current password is incorrect.";
  }

  if (text.includes(NO_ACCOUNT_ERROR)) {
    return "No account found for this Google account. Please register first.";
  }

  if (text.includes("code verifier") || text.includes("flow state")) {
    return "This link can only be used in the browser or app where you asked for it. Please request a new one and open it there.";
  }

  if (text.includes("token has expired or is invalid")) {
    return "That code is wrong or has expired. Check the newest email or ask for a new code.";
  }

  if (text.includes("expired") || text.includes("invalid or has expired")) {
    return "This link has expired or was already used. Please request a new one.";
  }

  const waitSeconds = /after (\d+) seconds?/.exec(text)?.[1];
  if (waitSeconds || text.includes("rate limit")) {
    return waitSeconds
      ? `Please wait ${waitSeconds} seconds before asking for another email.`
      : "Too many attempts. Please wait a few minutes and try again.";
  }

  if (text.includes("provider is not enabled") || text.includes("unsupported provider")) {
    return "Google sign-in isn't available right now. Please sign in with your email instead.";
  }

  if (text.includes("access_denied") || text.includes("access denied")) {
    return "Google sign-in was cancelled. You can try again or use your email.";
  }

  if (text.includes("invalid login credentials")) {
    return "Incorrect email or password.";
  }

  if (text.includes("email not confirmed")) {
    return "Please confirm your email first. Check your inbox for the confirmation link.";
  }

  if (text.includes("already registered") || text.includes("already been registered")) {
    return "An account with this email already exists. Try signing in instead.";
  }

  if (text.includes("same password") || text.includes("different from the old")) {
    return "Your new password must be different from your old one.";
  }

  if (text.includes("password") && text.includes("least")) {
    return "That password is too short. Use at least 8 characters.";
  }

  if (
    text.includes("network") ||
    text.includes("failed to fetch") ||
    text.includes("timed out")
  ) {
    return "Can't reach the server. Check your internet connection and try again.";
  }

  return fallback;
}

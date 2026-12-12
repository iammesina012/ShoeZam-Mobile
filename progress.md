# ShoeZam progress log

Last updated: 2026-12-12. Newest information first inside each section.

## Done
- Full codebase review, then the approved plan (Stages 0 to 7 in `task_plan.md`): bug fixes, less duplicated code, smaller screens, accessibility labels, "Coming soon" markers, cleaner types and theme, README and config. About 60 small commits, each checked with typecheck and lint.
- Fixed the white screen after login/logout (route guards now say where to go).
- Profile: name prefilled from registration; username and mobile number removed; email read-only; stats card with Member since and Orders.
- Forgot password: request screen, reset screen, 60-second resend cooldown, clear "Check your email" message.
- Plain-language error messages instead of raw Supabase text on all auth screens.
- Everything is pushed to GitHub (`main`). Rewrote two early commit messages to drop the Co-Authored-By line before pushing.

## Next
1. Retest forgot password with a real email once the Supabase email limit resets.
2. Resend confirmation email button.
3. Change Password on the Account screen.
4. Then decide: Google sign-in, Supabase tables, product descriptions, app icon, tests.

## Problems and open items
- **Forgot password is not verified with a real email yet.** Reset link opened to "PKCE code verifier not found". The link must open in the same browser and on the same address (`localhost:8081`) where the reset was requested. Only tested with fake responses so far.
- **Supabase email limit.** The built-in sender allows 2 emails per hour for the whole project. It was hit on 2026-12-12 (about 10:45 PM Philippines time). Fix: set up custom SMTP (Authentication, Emails, SMTP Settings).
- **Check Supabase redirect settings.** Authentication, URL Configuration: Site URL `http://localhost:8081`; Redirect URLs `http://localhost:8081/**`, `shoezam://**` (and `exp://**` for Expo Go). Not confirmed by the user yet.
- Brave browser kept closing when typing in a field (not caused by the app, cause unknown). Workaround: paste the text or use another browser.
- Wide screenshot note: in the web build the name and phone in `AddressSummary` may run together (probably a web-only spacing quirk). Not checked on a phone.
- The app has never been run on a phone by me. Everything was checked with typecheck, lint and the web build.
- Correction: the `package.json` / `package-lock.json` edits were not lost. The user committed them as `ca67496` ("chore: update dependencies to latest versions") before the push.
- Local branch `backup-before-rewrite` still exists (safe to delete).

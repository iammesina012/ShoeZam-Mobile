# ShoeZam progress log

Last updated: 2026-12-13. Newest information first inside each section.

## Done
- 2026-12-13: Supabase tables, step 4: `orders` and `order_items` tables and the `place_order` function (supabase/orders.sql), applied with the user's OK and checked (RLS on both, read-only policies, the app can only select; only signed-in users can run place_order). Orders are created only by place_order, which saves the order and its items together and works out the total itself. The app loads orders from the table (order number is now SZ- plus 8 characters of the id; the picture is looked up from the product id) and Place Order waits for the save, shows an error if it fails and only empties the bag after the order is saved. Tested on the web with fake responses (list, failed order, retry). Not yet tested against the real tables. Old orders on the phone are not copied.
- 2026-12-13: Supabase tables, step 3: `wishlist` table created (supabase/wishlist.sql, with the permission lines this time), applied with the user's OK and checked (RLS on, 3 policies, signed-in users can select/insert/delete, anon nothing). The app loads the hearts from it; tapping a heart changes it at once and saves in the background, and a failed save puts the heart back and shows a toast with a warning icon. Old hearts saved on the phone are not copied. Tested on the web with fake responses. Not yet tested against the real table.
- 2026-12-13: Found with a real account that the `profiles` and `addresses` tables gave "permission denied" (403): this project does not grant table permissions by itself. Fixed with grant/revoke lines (also added to the SQL files). The error screen now says "We couldn't load your account. Check your internet connection and try again." Adding an address works against the real table.
- 2026-12-13: Supabase tables, step 2: `addresses` table created (supabase/addresses.sql), applied with the user's OK and checked (RLS on, 3 policies, 11 columns). The app now loads addresses from it and add/edit wait for the save and show an error if it fails. Which address is selected for checkout stays on the device. Old addresses saved on the phone are not copied over. Tested on the web with fake responses: list loads from the table, add (also after a failed try) and edit send the right data. Not yet tested against the real table.
- 2026-12-13: Supabase tables, step 1: created the `profiles` table in the Mobile App project (supabase/profiles.sql). Applied with the user's OK and checked: 3 users, 3 profile rows, row-level security on, 3 policies, sign-up trigger in place. 
- 2026-12-13: Supabase tables, step 1b: the profile name now loads from and saves to the `profiles` table. The photo stays on the device. Saving waits for Supabase, the button is disabled while saving, and a failed save shows "We couldn't save your profile..." and keeps the old name. Tested on the web with fake responses: name loads from the table, save sends the user id and name, failed save shows the error. Not yet tested against the real table.
- 2026-12-13: Google sign-in code: `signInWithGoogle` (web redirects the page; phone opens an in-app browser and finishes with the code), friendly Google errors, shared `GoogleSignInButton` ("or" divider + button) on Login and Register. Checked on the web: the button sends the browser to Supabase, which answers "provider is not enabled" because Google is not turned on yet.
- 2026-12-13: Profile: Save Changes is disabled until the name or photo is different from what is saved, and goes back to disabled after saving. The Done button was removed; the "saved" message stays. Tested on the web.
- 2026-12-13: Empty states sat too low on a phone (the status bar and header take more room at the top than the bottom has). First tried a component that measures itself, which was far too complicated and unreliable, so it was removed. Now `EmptyState` just has `paddingBottom: 40` to lift the content a little. Needs a look on the phone; adjust the number if it still looks off.
- 2026-12-13: Empty states made consistent. Checked every empty state in the app: 5 used the shared `EmptyState`, 8 were hand-built and 4 of those sat near the top instead of the middle (Shop, Brand with filters, Search, Edit Address not found). All now use `EmptyState`, with an icon, a title and a message, and the old copied styles were removed. Measured in the web build: gap above equals gap below on every screen checked.
- 2026-12-13: Fixed Change Password bug found in real testing: after the first change the button stayed "Done", so the second press just went back to Account. Typing in either field now switches it back to "Update Password". Tested two changes in a row on the web.
- 2026-12-13: Profile save now shows "Your profile has been saved." on the screen and the button becomes Done (popups do nothing on the web). Tested on the web.
- 2026-12-13: Change Password: `change-password` screen, menu item enabled on the Account screen. The result shows on the screen instead of a popup (popups do nothing on the web).
- 2026-12-13: Resend confirmation email: `resendConfirmation` in the auth context, shared `useCooldown` hook (also used by forgot password), "Resend email" button with countdown on the register screen. Tested on the web with fake responses.
- 2026-12-13: Forgot password confirmed working on the web with a real email. Fixed the console warning "button cannot be a descendant of button" (product card is now a link, the heart stays a button).
- Full codebase review, then the approved plan (Stages 0 to 7 in `task_plan.md`): bug fixes, less duplicated code, smaller screens, accessibility labels, "Coming soon" markers, cleaner types and theme, README and config. About 60 small commits, each checked with typecheck and lint.
- Fixed the white screen after login/logout (route guards now say where to go).
- Profile: name prefilled from registration; username and mobile number removed; email read-only; stats card with Member since and Orders.
- Forgot password: request screen, reset screen, 60-second resend cooldown, clear "Check your email" message.
- Plain-language error messages instead of raw Supabase text on all auth screens.
- Everything is pushed to GitHub (`main`). Rewrote two early commit messages to drop the Co-Authored-By line before pushing.

## Next
1. Try resend confirmation and Change Password with a real account (watch the Supabase email limit).
2. Turn on Google in Google Cloud and Supabase (user), then test Google sign-in on web and on the phone.
3. Supabase tables, next ones: saved payment methods, bag (one at a time). Then the Google login for registered users only.
4. Then decide: product descriptions, app icon, tests.

## Problems and open items
- `Alert.alert` does nothing in the web build. Screens that must work on the web show messages on the screen instead. Still using `Alert.alert`: the photo picker error on Profile, and the sign-out error on the Account screen.
- Change Password does not ask for the current password. Supabase may ask the user to sign in again for a sensitive change; the screen would then show a generic error.
- Forgot password works on the web. The earlier "PKCE code verifier not found" error happens when the link is opened in a different browser or address than where the reset was requested. The "Requiring unknown module" crash was a stale Metro server; fixed with `npx expo start --clear`. Not yet tried on a phone.
- **Supabase email limit.** The built-in sender allows 2 emails per hour for the whole project. It was hit on 2026-12-12 (about 10:45 PM Philippines time). Fix: set up custom SMTP (Authentication, Emails, SMTP Settings).
- **Check Supabase redirect settings.** Authentication, URL Configuration: Site URL `http://localhost:8081`; Redirect URLs `http://localhost:8081/**`, `shoezam://**` (and `exp://**` for Expo Go). Not confirmed by the user yet.
- Brave browser kept closing when typing in a field (not caused by the app, cause unknown). Workaround: paste the text or use another browser.
- Wide screenshot note: in the web build the name and phone in `AddressSummary` may run together (probably a web-only spacing quirk). Not checked on a phone.
- The app has never been run on a phone by me. Everything was checked with typecheck, lint and the web build.
- Correction: the `package.json` / `package-lock.json` edits were not lost. The user committed them as `ca67496` ("chore: update dependencies to latest versions") before the push.
- Local branch `backup-before-rewrite` still exists (safe to delete).

# ShoeZam task plan

Each step is one change, then lint + typecheck, then one commit (no Co-Authored-By line).
Legend: `[x]` done (checked against `git log`), `[ ]` not done yet.

Rules for every code step: one change, then `npx tsc --noEmit` and `npx expo lint`, then **one commit with a short message**, then a plain-language explanation. Never two steps in one commit. Don't touch `package.json`, `package-lock.json` or the Supabase backend without asking.

### Stage 0: Housekeeping
- [x] **0a.** Add `findings.md` and `task_plan.md` ("Add codebase review findings and plan").
- [x] **0b.** Commit the login/register spacing fix ("Center login and register content on the full screen").

### Stage 1: Fix bugs
- [x] 1. Checkout no longer crashes when a product is missing.
- [x] 2. Product page shows a proper "not found" screen and a typed route param.
- [x] 3. Validate saved data when loading from storage.
- [x] 4. Per-account local data (keys include the user id).
- [x] 5. Prefill the profile email from the signed-in account.
- [x] 6. Fix `AuthModeSwitch` stuck state.
- [x] 6. Remove the broken `reset-project` script.
- [x] 6. Don't throw in `selectPaymentMethod`.

### Stage 2: Remove duplication
- [x] 7. `formatCurrency` in `utils/money.ts`, used everywhere.
- [x] 8. One `EMAIL_PATTERN` (`utils/validation.ts`) and one `firstParam` (`utils/route.ts`).
- [x] 9. `getBagLines` / `getBagTotal` shared by bag and checkout.
- [x] 10. Single bag item lookup helper in `BagContext`.
- [x] 11. `useCatalogFilters` shared by shop, brand and search results.
- [x] 12. Shared `AddressSummary` component.
- [x] 13. Payment helpers moved to `utils/payment.ts`.

### Stage 3: Split long screens
- [x] 14. `AuthField`, used in login and register.
- [x] 15. `BottomSheet` / `FilterSheet` / `SortSheet` split out of `CatalogControls`.
- [x] 16. `BagItemRow`, `OrderCard`, `ColorPicker`, `SizePicker`, `AddedToBagModal`.
- [x] 17. Shared `EmptyState` and `ErrorScreen`.

### Stage 4: Accessibility
- [x] 18. Labels, roles, selected states and larger tap areas on header, product cards, hearts, bag buttons, color/size choices, search, filter/sort and sheets.

### Stage 5: Dead UI and empty states
- [x] 19. Change Password, Dark Mode, Notifications and the bell marked "Coming soon".
- [x] 20. Profile save confirmation and accurate filter empty message.

### Stage 6: Types and theme cleanup
- [x] 21. `types.ts` split by domain, `import type` fixes, unions for sort value and payment provider.
- [x] 22. Repeated border/divider colors moved into the theme, needless `as const` removed.

### Stage 7: Docs and config
- [x] 23. `.env.example` added.
- [x] 24. README updated.
- [x] 25. Help Center FAQ text fixed.
- [x] 26a. Splash screen color set to the brand red.
- [x] 26b. App icon and the logo inside the app (done 2026-12-15): a red square with a white sneaker in front of a dark red lightning bolt, and a "ShoeZam" wordmark with a red bolt in front, replacing the "forever" logo that was not ours. Both are simple placeholders drawn by Claude; the sources are in `assets/branding/`.
- [x] 26c. Android package name `com.shoezam.app` (user has an Android phone, OnePlus Nord CE5; an iOS bundle identifier is not needed, so skipped).
- [ ] 26d. Android development build with EAS (project is set up: `expo-dev-client`, `eas.json`, `android.package`). Left for the user: `eas login`, then `eas build --platform android --profile development`, install the APK on the phone, confirm `shoezam://**` is in Supabase Redirect URLs, then test Google sign-in on the phone.

### Stage 8: Added after the review
- [x] Fix white screen after login/logout (`redirectTo` on the route guards).
- [x] Profile name prefilled from the registration full name.
- [x] Remove username and mobile number from the profile; email is read-only; Account screen shows the email; Terms text updated.
- [x] Profile stats card (Member since, Orders). The default address card and wishlist count were tried and removed on purpose.
- [x] Forgot password: send reset email, forgot screen, login link, reset screen, recovery tracking, resend cooldown.
- [x] Plain-language error messages on login, register, forgot, reset and the email link screen.
- [x] Verify forgot password end to end with a real email (the user confirmed the reset works on the web, 2026-12-13).
- [x] Fix the "button inside a button" console warning on product cards (the card is now a link).
- [x] Resend confirmation email button after registering (60-second cooldown, shared `useCooldown` hook). Tested on the web with fake responses; not tried with a real email yet.
- [x] Change Password (Account screen): new screen with the 8-character rule and a match check, opened from the menu. Tested on the web with fake responses.
- [x] Profile "saved" message now shows on the screen (the old `Alert.alert` popup does nothing on the web); the button turns into Done.
- [x] Empty states: every screen uses the shared `EmptyState` (centered, same fonts, colors and icon size).

### Later (needs a decision first)
- [x] Google sign-in code: `signInWithGoogle` in the auth context and a "Continue with Google" button on Login and Register. Uses Supabase browser sign-in, so no new packages and no development build needed.
- [x] Google sign-in setup in Google Cloud and Supabase (done; the user confirmed Google sign-in works on the web). Testing it on the phone waits for the development build (26d).
- [x] Move bag, wishlist, addresses, orders and saved payments into Supabase tables with row-level security. Done so far: `profiles` table (name only), `addresses` table, `wishlist` table, `orders` + `order_items` tables, `payment_methods` table, `bag_items` table (all tables done).
- [x] Together with the tables: add a `profiles` table, and make Login with Google only work for registered users (no profile row: sign out and show "No account found, please register first"). Today Google sign-in creates an account silently from either screen. Decided on 2026-12-13 to do it with the tables step, not before.
- [x] Change Password now asks for the current password first (checked by signing in again; wrong password shows "Your current password is incorrect.").
- [x] Google accounts and passwords (decided and done 2026-12-18): (a) Change Password is hidden for Google-only accounts (and its screen redirects). (b) Forgot Password for a Google-only email sends no email and shows "This account uses Google Sign-In" with a Continue with Google button (`is_google_only_email` function, `supabase/google_only_email.sql`). Trade-off accepted: it reveals that an email belongs to a Google-only account. (c) Not needed: Google-only accounts cannot add a password through Forgot Password any more. (d) Closed by the same change: a Google-only email cannot get a reset link.
- [x] Profile picture is saved in Supabase Storage (bucket `avatars`) so it follows the account to other devices.
- [ ] Real product descriptions (still placeholder text). The admin can now edit them in Admin Panel > Products, so this is data entry, not code.
- [x] Remove unused dependencies (peer dependencies verified first).
- [x] Notifications (2026-12-19): in-app order updates only (placed, processing, shipped, delivered, cancelled), no push and no promos. `supabase/notifications.sql` APPLIED and tested; bell with red dot, Notifications screen, tap opens the order. Still to try on the phone.
- [x] Dark Mode. Step 1 done (2026-12-19): DARK_COLORS + ThemeContext (saved on the device), the Account switch works, Home and the bottom bar converted, white logo. The user approved the colors. Step 2 done (2026-12-19): shopping screens, their popups and sheets, address screens and Notifications. Step 3 done (2026-12-19): account and sign-in screens. Step 4 done (2026-12-19): Admin Panel. Final pass done (2026-12-19): darker status badges, navigation theme so no white shows behind screens, README. Checked on the phone by the user (2026-12-19): looks good.
- [x] Forgot Password uses a 6-digit code (2026-12-20). Gmail SMTP and email template set up; the user tested a real email.
- [x] Notification settings (2026-12-20): Order updates switch under Account. Still to try on the phone.
- [x] Home banners managed by the admin, swipe + dots, auto-slide every 5s (2026-12-20). Real banners uploaded; auto-slide still to check on the phone.
- [ ] Color pictures (2026-12-20). Code and database done; still to do: add real photos per color and try on the phone.
- [x] Checkout offers the saved payment methods (2026-12-20), simulated. Still to try on the phone.
- [x] Terms & Privacy text updated (2026-12-19): account sign-in, data stored in Supabase, who can see it, simulated payments.
- [ ] Hosted web version (asked 2026-12-18, NOT now, after the app is finished). The web build works: `npx expo export --platform web` makes `dist/` (8.7 MB, only the publishable key inside). Plan: `eas login`, `eas deploy` (free Expo hosting, gives a `something.expo.app` link), add that link to Supabase Authentication > URL Configuration (and Google Cloud if Google sign-in fails there). Catch found: on a plain static host `/product/<id>` and `/brand/<id>` give "not found" unless the host sends them to `product/[id].html` and `brand/[id].html` (Vercel needs a rewrite; Expo hosting should handle it, untested). Also check how it looks on a wide desktop screen first. Link goes in the README and job applications.
- [ ] Tests (skipped again on 2026-12-18: the user wants to keep building and improving the app first). Idea for later: a few unit tests for the helpers in src/utils with Node's built-in test runner (`node --test`), no new packages, one `test` line in package.json. Options when wanted: unit tests for the helpers in src/utils (price, bag total, filters, card masking, error messages) and/or a few Playwright flows (login, checkout) against a test Supabase account.

### Admin panel (planned 2026-12-15, not started)
Goal: an admin sets products, descriptions and shoe images instead of them being hard-coded. Kept simple on purpose.

**Decisions (agreed 2026-12-15)**
- **Who is an admin:** a `role` column on `profiles` (`customer` by default, `admin` for chosen accounts). The first admin is the user's own account, set once with SQL in the Supabase SQL editor (SQL shown first, applied only after "Yes, apply it"). Nobody can become admin by registering or editing their profile.
- **How they log in:** the normal Login screen (email or Google). There is no separate admin login. After sign-in the app reads the role; only admins see an "Admin Panel" entry (for example on the Account page).
- **Security lives in the database, not the app:** hiding a button is only cosmetic. A security-definer function `is_admin()` is used by row-level security so that everyone can read products but only admins can add, edit or delete them; only admins can upload shoe images to storage (everyone can view them); users cannot change their own `role`. Remember this project does not auto-grant table privileges: every new table or function needs an explicit `revoke all` then `grant`.
- **Where it lives:** extra screens inside this same app (`src/app/admin/...`), behind a route guard that also checks the admin role. Best used on the web build (typing prices and uploading images is easier on a computer), but it also works on the phone.

**Steps (one change per commit, SQL shown and approved first)**
- [x] A1. (`supabase/admin_role.sql` APPLIED 2026-12-15 and verified; the user's own account was made the first admin with one update, run with the user's OK) SQL: add `profiles.role` (+ `is_admin()` function, rule that users cannot change their own role). Set the user's account as the first admin.
- [x] A2. (done 2026-12-15; `/admin` is a placeholder screen for now) App: read the role in the profile context, expose `isAdmin`, show the "Admin Panel" entry only for admins, add the admin route guard.
- [x] A3. (`supabase/products.sql` APPLIED 2026-12-15 and verified; the 5 current shoes keep their built-in pictures until an admin uploads new ones) SQL: `products` table (id, name, brand, price, description, colors, sizes, image paths, hidden flag) with RLS (read: everyone signed in; write: admins) and a public Storage bucket for shoe images (upload: admins only). Move the current catalog from `src/data/products.ts` into the table with a seed.
- [x] A4. (done 2026-12-15, one commit per screen; `src/data/products.ts` deleted) App: read products from Supabase instead of the code (Home, Shop, Brand, Search, Product, Bag, Wishlist, Checkout), with loading and error states like the other contexts. Shoe images come from Storage URLs instead of `require`; order items keep only `product_id` and the picture is looked up again. This is the biggest step.
- [x] A5. (done 2026-12-15; picture upload only tested by reading the code, the web test cannot open the file picker) Admin screens, products: list, add, edit, hide or delete (name, brand, price, description, colors, sizes, images).
- [x] A6. (done 2026-12-15) Admin screens, orders: list all orders and change their status (placed, processing, shipping, delivered, cancelled), so the status timeline on Order Details becomes real. Needs an SQL policy so admins can read all orders and update their status.
- [x] A9. (done 2026-12-17) Admin bottom bar (Dashboard, Products, Brands, Orders) and a Dashboard: Total Revenue (without cancelled), Total Orders, To Process, Products, 5 recent orders. No database changes.
- [x] A8. (done 2026-12-17) (asked 2026-12-17) Customer "Cancel Order" button on Order Details, only while the order is still "Placed". Needs a Supabase rule (show the SQL first).
- [x] A7. (done 2026-12-17) Test with two accounts (admin and normal): a normal user must not see the panel and must be refused by the database if they try to write products.

- [x] A5b. (2026-12-15) Brands in a table: `supabase/brands.sql` applied, `BrandsContext`, admin Brands list and form. Done: logos uploaded, built-in files deleted.

Open questions for later: (brands question answered: yes, done in A5b); how many images per product; delete or only hide products that appear in old orders (hide is safer).

---

## Verification
- After each step: `npx tsc --noEmit` and `npx expo lint` must pass before the commit.
- Check the affected screen on a device or the web build. Stage 1 checks: unknown product id in the bag must not crash; two accounts on one device must not share data; corrupt saved data must fall back to empty.
- `git log --oneline` should show one small commit per step.

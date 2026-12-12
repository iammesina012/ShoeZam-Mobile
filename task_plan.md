# ShoeZam task plan

Each step is one change, then lint + typecheck, then one commit.


Rules for every code step: one change, then `npx tsc --noEmit` and `npx expo lint`, then **one commit with a short message**, then a plain-language explanation to you. Never two steps in one commit. I won't touch `package.json`, `package-lock.json` or the Supabase backend without asking.

### Stage 0: Housekeeping
- **0a.** Create `findings.md` and `task_plan.md` from this document. Commit: "Add codebase review findings and plan".
- **0b.** Commit the existing login/register spacing fix. Commit: "Center login and register content on the full screen".

### Stage 1: Fix bugs (safe, high value)
1. **Checkout: stop crashing when a product is missing** (A2, A3). Skip or flag unknown bag items and show a message instead of throwing. Files: `checkout.tsx`, `tabs/bag.tsx`.
2. **Product page: proper "not found" screen** and typed route param (A5). File: `product/[id].tsx`.
3. **Validate saved data on load** (A4). Add `restoreValue` guards for bag, wishlist, addresses, orders and saved payment methods. Files: the contexts, plus a small helper.
4. **Per-account local data** (A1). Namespace storage keys by `session.user.id` (or clear on sign-out). This is the biggest fix and touches `usePersistentState` and the contexts, so it gets its own careful step with a manual test (two accounts on one device).
5. **Prefill profile email from the signed-in account** (A9). File: `profile.tsx` / `ProfileContext`.
6. **Fix `AuthModeSwitch` stuck state** (A7), **remove the broken `reset-project` script** (A8), **don't throw in `selectPaymentMethod`** (A10). Three separate tiny commits.

### Stage 2: Remove duplication (behavior must not change)
7. `utils/money.ts` with `formatCurrency`. Use it in all 6 places (B2).
8. `utils/validation.ts` with one `EMAIL_PATTERN` (B3), and `utils/route.ts` with `firstParam` (B4).
9. `hooks/useBagTotals` (or a `getBagLines` helper) for lookup + total, used by bag and checkout (B1).
10. `BagContext`: single `isSameItem` helper (B8).
11. `useCatalogFilters` hook used by shop, brand and search-results (B5), with typed filter ids and sort values (C).
12. `AddressSummary` component (B6).
13. Move payment helpers to `utils/payment.ts` and reuse `getPaymentCategory` (B12).

### Stage 3: Split long screens (one component per commit)
14. `AuthField`, then use it in login, then register (B7). Delete unused `register*` styles.
15. `BottomSheet` / `FilterSheet` / `SortSheet` from `CatalogControls` (B9, D).
16. `BagItemRow`, `OrderCard`, `ColorPicker` / `SizePicker` / `AddedToBagModal`.
17. Shared `EmptyState` component (B10) and shared error screen (B11).

### Stage 4: Accessibility
18. `Header` buttons (labels + roles), then `ProductCard` / wishlist hearts, then bag quantity and delete, then product color/size chips, `SearchBar`, `CatalogControls`, `MenuItem`. One commit per component. Increase tiny touch targets with `hitSlop`.

### Stage 5: Dead UI and empty states
19. Hide or mark "coming soon" for Change Password, Dark Mode, Notifications and the bell, or remove them (your choice, see the question below).
20. Profile save feedback. Honest filter empty messages.

### Stage 6: Types and theme cleanup
21. Split `types.ts` by domain. `import type` fixes. Unions for provider / sort value.
22. Move stray hex colors into `theme/colors.ts`. Remove needless `as const`.

### Stage 7: Docs and config
23. Add `.env.example`. 24. Update README (structure, features, run instructions, "payments are simulated"). 25. Fix Help Center FAQ text. 26. `app.json` splash color, icon and identifiers.

### Deliberately NOT in this plan (needs your decision first)
- Moving data to Supabase tables with RLS, forgot-password flow, tests, removing unused dependencies, real product descriptions. These were in our earlier roadmap and come after this cleanup.

---

## Verification
- After each step: `npx tsc --noEmit` and `npx expo lint` must pass before the commit.
- Behavior check on the device or simulator for the affected screen. For Stage 1 specifically:
  - Seed the bag with an unknown product id, then open the bag and checkout. It must show a message, not crash.
  - Sign in as user A, add items, sign out, sign in as user B. B must see an empty bag, wishlist, orders and addresses.
  - Corrupt a saved value on purpose. The app must fall back to empty data.
- Stage 2 refactors: screens must look and behave exactly as before (compare totals and prices before and after).
- `git log --oneline` should show one small commit per step.

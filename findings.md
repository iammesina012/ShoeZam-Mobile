# ShoeZam codebase findings

Review of every file in `src/` plus README, package.json, app.json. Nothing was changed during the review.


## A. Bugs and crash risks (highest priority)
| # | Where | Problem |
|---|---|---|
| A1 | `context/*Context.tsx` (all 6 use fixed AsyncStorage keys like `shoezam:bag:v1`) | **Data is shared between accounts on one phone.** Sign out, sign in as someone else, and you see the first user's bag, wishlist, addresses, orders, profile and saved payment methods. Nothing is cleared on sign-out. |
| A2 | `app/checkout.tsx:44-46` | `handlePlaceOrder` **throws** `Product ... was not found` inside a press handler. A stale product id in the saved bag crashes the app on "Place Order". |
| A3 | `app/tabs/bag.tsx:93` and `checkout.tsx` | Bag rows for unknown products are silently hidden (`return null`), but the bag still counts as non-empty and shows Checkout. The user sees an empty-looking list and a button that leads to A2. |
| A4 | `hooks/usePersistentState.ts:34-40` + all contexts except Profile and Payment | Saved JSON is cast with `as T`, with no shape check. A corrupted or old-format value (for example `bagItems` not being an array) crashes on `.map` or `.find`. Only profile and the selected payment method validate. |
| A5 | `app/product/[id].tsx:37-39` | "Product not found" is a bare `<Text>` with no safe area, header or back button. `useLocalSearchParams()` has no type, so `id` can be `string \| string[]` (a list never matches `===`). |
| A6 | `app/checkout.tsx` | `canPlaceOrder` ignores a missing selected address or payment on stale data, and the total is computed in the screen (see B1). There is no error path if `createOrder` fails. |
| A7 | `components/AuthModeSwitch.tsx:16-22` | `isSwitching` is set to true and never reset. It only works because the screen unmounts on `router.replace`. If navigation is blocked, both tabs stay disabled. |
| A8 | `package.json` `reset-project` script | Points at `./scripts/reset-project.js`, which does not exist. |
| A9 | `app/profile.tsx:30` | The profile email field starts empty (`profile.email` is `""`) and is never filled from the signed-in account (`session.user.email`). Mobile number and username are required, so a new user can't save a profile without typing their own email again. |
| A10 | `context/PaymentContext.tsx:62-64` | `selectPaymentMethod` throws for unavailable methods. Safe today (the UI disables them) but it's a latent crash. |

## B. Duplicated code
| # | What is duplicated | Places |
|---|---|---|
| B1 | **Total price calculation** (`PRODUCTS.find` + `price × quantity` reduce) | `tabs/bag.tsx:32-38`, `checkout.tsx:29-32`; the product lookup itself is repeated 5 times |
| B2 | **PHP currency formatting** (`toLocaleString("en-ph", {style:"currency",currency:"PHP"})`) | 6 places (`ProductCard`, `product/[id]`, `bag`, `checkout`, own `formatCurrency` in `order-history`). Locale casing is also inconsistent (`en-ph` vs `en-PH`) |
| B3 | **`EMAIL_PATTERN` regex** | `login`, `register`, `profile`, `payment-method-form` (4 copies) |
| B4 | **Route param unwrapping** (`Array.isArray(x) ? x[0] : x`) | `auth/callback`, `address-form`, `payment-method-form` (x2), etc. (5 places) |
| B5 | **Filter/sort state boilerplate** (selectedColors/Sizes/sortOption + `filterSections` + `getFilteredProducts` + `sortCatalogProducts`) | `shop.tsx`, `brand/[id].tsx`, `search-results.tsx` (about 40 near-identical lines each) |
| B6 | **Address card JSX** (name, phone, formatted address) | `checkout.tsx`, `address-selection.tsx`, `my-addresses.tsx` |
| B7 | **Auth and profile input blocks** (label, icon, input, error) | `login.tsx` (2), `register.tsx` (4, each with its own `register*` style override), `profile.tsx` (4) |
| B8 | **Bag item lookup** (`find` by productId+color+size) | `BagContext.tsx` ×4 (add, increase, decrease, remove) |
| B9 | **Bottom sheet animation** (modal + `Animated.spring` + translateY) | `CatalogControls.tsx` filter sheet and sort sheet |
| B10 | **Empty-state UI** with per-screen styles (`emptyState`, `emptyTitle`, `emptyMessage`, `emptyButton`) | bag, wishlist, order-history, my-addresses, address-selection, payment-methods, brand, shop, search-results |
| B11 | **Error and retry screens** | `_layout.tsx` (`errorScreen`) and `PersistenceGate.tsx` (`overlay`) |
| B12 | **Card/e-wallet provider checks** | `isCardProvider` in `payment-method-form.tsx` repeats the logic of `getPaymentCategory` in `data/paymentProviders.ts` |
| B13 | **Persistence state merge** | `PaymentContext.tsx:40-55` hand-merges two `persistence` objects |

## C. Naming and TypeScript
- `sortOption: string` and `CatalogSortOption.value: string` should be a union (`"name-ascending" | ...`). `filters: Record<string, string[]>` is loose (ids `brands`, `colors`, `sizes` are magic strings).
- `types.ts` (179 lines) mixes domain types (Product, Order), prop types and context types in one file.
- `Header.tsx` and `SearchBar.tsx` import types without `import type`.
- `payment-methods.tsx` stores `provider: string` instead of `PaymentProvider`. Many helpers in `payment-method-form.tsx` take `provider: string` instead of the union.
- Inconsistent names: `toastTime` (a ref to a timer), `productBrand` style that shows color and size (`bag.tsx:145`), `selectionScreen` style shared by many non-selection screens, `checkout.styles` used by address and my-addresses screens, `bag.styles` used by checkout.
- `PAYMENT_METHODS.icon` is a plain string literal, not tied to the Ionicons name type.
- `callbackStyles` in `auth/callback.tsx` uses needless `as const` on every value. `COLORS` has no `as const`.
- Many hex colors bypass the theme (`"red"` in `ProductCard`, `#E5E5EA`, `#D6D6D6`, `#F0F0F0`, `#D5D5D5`, order status colors, tab bar).
- Unused style `registerInputContainer` in `auth.styles.ts`.

## D. Screens that are too long (split candidates)
| File | Lines | Suggested split |
|---|---|---|
| `components/CatalogControls.tsx` | 439 | `BottomSheet` + `FilterSheet` + `SortSheet` |
| `app/register.tsx` | 354 | `AuthField` component (also used by login) |
| `app/payment-method-form.tsx` | 273 | move pure helpers (`isValidIdentifier`, `maskIdentifier`, labels) to `utils/payment.ts` |
| `app/address-form.tsx` | 255 | already config-driven; extract `AddressFormField` |
| `app/tabs/bag.tsx` | 238 | `BagItemRow` |
| `app/product/[id].tsx` | 225 | `ColorPicker`, `SizePicker`, `AddedToBagModal` |
| `app/order-history.tsx` | 179 | `OrderCard` |
| `app/checkout.tsx` | 185 | `AddressSummaryCard`, `PaymentSummaryCard` |

## E. Missing error handling and empty states
- No error handling around `createOrder` / `clearBag` / navigation in checkout.
- Product / brand screens: brand not found and empty states exist (good). The product-not-found state is bare (A5).
- `profile.tsx`: no feedback after saving (just `router.back()`), and nothing if the context failed to save.
- No loading or skeleton states on any list (fine for local data, needed once the data is remote).
- Search results: a "No products found" state exists, but the filter-only empty message in `shop` and `brand` says "color and size" even if the cause is different.
- Dead UI that does nothing: notification bell (`Header`), **Change Password**, **Dark Mode** switch (hardcoded `value={false}`, no handler), **Notifications** menu item. These look functional but are not.
- No "forgot password" on login.

## F. Accessibility
Good already: auth, profile, address and payment forms have input labels and `alert` roles; address and payment selection use `radio` roles.
Missing:
- `Header`: back, bag and notification buttons have **no `accessibilityLabel` or role**.
- `ProductCard` and `product/[id]`: wishlist heart has no label or selected state; card `Pressable` has no label.
- `bag.tsx`: the `+` and `-` quantity buttons, and the swipe-only "Delete" (no non-gesture alternative) have no labels.
- `product/[id]`: color swatches and size chips have no labels or `selected` state (colors are conveyed by color alone).
- `SearchBar`: the input has no `accessibilityLabel`.
- `CatalogControls`: Filter/Sort buttons, close buttons and option chips have no labels or `selected` state.
- `MenuItem`: no `accessibilityRole="button"`.
- `search-results.tsx` header back and bag buttons have no labels.
- Touch targets: wishlist button is 32×32 and quantity buttons are small (below the 44pt guideline).
- Mixed `TouchableOpacity` (14 files) and `Pressable`.

## G. README vs code
| README says | Reality |
|---|---|
| "copy `.env.example` to `.env.local`" | **`.env.example` does not exist** |
| Project structure lists `app, components, context, data, styles, theme, utils` | Also has `hooks/`, `lib/`, `types.ts`, `app/auth/`, `app/tabs/` |
| Feature list | Omits checkout, order history, addresses, profile (with photo), payment method management, Help Center, Terms and Privacy, sign-out |
| No run instructions | No install/start steps, Expo SDK version, or note about needing a dev build vs Expo Go |
| Help Center FAQ says "Shop button on the Home screen" | Home has a "Shop All" brand card, not a Shop button |
| "Project status" note is accurate | Add that payments are simulated on purpose (portfolio demo) |

## H. Project config
- `app.json`: splash background `#208AEF` (template blue) doesn't match the red brand. No app icon, `ios.bundleIdentifier` or `android.package`.
- `package.json`: has deps that nothing imports (`expo-glass-effect`, `expo-symbols`, `@expo/ui`, `expo-device`, `expo-font`). **Verify before removing**; some are peer deps of Expo packages. `package.json` and `package-lock.json` already have uncommitted changes that are not mine.
- No tests, no test script.
- Product descriptions are lorem ipsum (`product/[id].tsx:169`).

## I. Pre-existing uncommitted work
My earlier login/register spacing fix (`login.tsx`, `register.tsx`, `auth.styles.ts`) is not committed yet. It will be Step 0b.

---

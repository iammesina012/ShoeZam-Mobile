# ShoeZam

ShoeZam is a mobile shoe-shopping app built with Expo and React Native, with a Supabase backend. Customers can browse shoes, build a bag, check out, and follow their orders. Admins manage the shop from a built-in Admin Panel: products, brands, and customer orders.

## Why I Made This

I wanted to recreate one of my old school projects and try building it with modern tech for mobile app development. The original ShoeZam was a desktop app I made with Java, Java Swing, object-oriented programming, and Eclipse IDE. Since a footwear e-commerce app felt more suited to a website or mobile app, I decided to remake it as a mobile app.

## Features

### Shopping

- Swipeable banners on Home that also slide on their own
- Browse the shoe catalog and brand collections
- See each color of a shoe in its own picture
- Search products by name or brand
- Filter by brand, color, and size, and sort by name or price
- Add products to a wishlist
- Add shoes to the shopping bag, adjust quantities, and swipe to delete
- Check out with a saved shipping address, paying with Cash on Delivery or a saved e-wallet or card (simulated)
- Order History and Order Details with a status timeline, from Placed to Delivered
- Cancel an order while it is still Placed
- Order update notifications on the bell, with a red dot for unread ones, and a switch to turn them off

### Account

- Register and sign in with email and password (email confirmation, Forgot Password, Change Password) or with Google
- Profile (name and photo), saved shipping addresses (add, edit, delete), and sample saved e-wallet and card details (only a masked value is kept)
- Help Center and Terms & Privacy screens
- Dark Mode for the whole app, switched on in My Account and remembered on the device

### Admin Panel

Admin accounts get an Admin Panel on the Account screen, with a bottom bar:

- **Dashboard:** total revenue (without cancelled orders), total orders, orders still to process, product count, and the latest orders
- **Banners:** add, change, or delete up to 5 swipeable pictures on Home, each with an optional product to open
- **Products:** add, edit, hide from customers, or delete products, with a picture upload
- **Brands:** add, rename, or delete brands, with a logo upload
- **Orders:** every customer's order, with its items, address, and a status update (in the app, a cancelled order cannot be changed again)

> **Project status:** This is a portfolio project, so it is not meant for real customers. Payments are simulated on purpose: nothing is charged at checkout, and the e-wallet and card screens never take real payment details. Notifications are inside the app only (no push notifications).

## Tech Stack

- Expo SDK 58 and React Native, written in TypeScript, with the React Compiler
- Expo Router for navigation
- Supabase: Auth (email and Google), Postgres, and Storage
- Tested on Android and the web (it should also run on iOS, but I have not tried it)

## How the Data Is Protected

Every Supabase table has row-level security, so the app only ever receives the rows the signed-in person is allowed to see, whatever the app code asks for.

- Customers can read and change only their own profile, addresses, wishlist, bag, saved payment methods, orders, and notifications.
- Orders are created by a database function (`place_order`) that works out the total itself, so a customer cannot send their own price. A customer can only cancel their own order, and only while it is still Placed (`cancel_order`).
- The Admin Panel is a convenience for the screen. The database itself refuses admin actions from anyone who is not an admin, and nobody can give themselves the admin role from the app.
- Hidden products are never sent to customers.

The SQL for all of this is in the `supabase/` folder.

## Getting Started

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Set up Supabase (see **Supabase Setup** below).
3. Start the app:

   ```bash
   npx expo start
   ```

4. Press `w` to open it in the browser, or open it on a phone or an Android emulator or iOS simulator.

Check the code with `npx expo lint` and `npx tsc --noEmit`.

## Supabase Setup

1. Create a Supabase project and enable email/password authentication with email confirmation.
2. In the Supabase Auth URL configuration, allow the app callback URL `shoezam://auth/callback` (and `shoezam://**`).
3. Copy `.env.example` to `.env.local` and add the project URL and publishable key from the Supabase project settings. Use the `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` variable names. Restart Expo after changing them.
4. Run the files in `supabase/` once each, in this order, in the Supabase SQL Editor (each is safe to run twice):

   `profiles`, `registered`, `avatars`, `addresses`, `wishlist`, `payment_methods`, `admin_role`, `products`, `brands`, `orders`, `order_shipping`, `bag`, `admin_orders`, `cancel_order`, `google_only_email`, `close_internal_functions`, `notifications`, `notification_settings`, `banners`, `product_color_images`

   `product_ids.sql` was a one-time cleanup of my own data and is not needed for a new project.
   For Forgot Password, edit the **Reset Password** email template so it shows the code (`{{ .Token }}`) and set the email OTP length to 6. Supabase may require your own SMTP server before the template can be edited.
5. Make your own account an admin with the commented statement at the end of `admin_role.sql` (replace the email with yours).
6. Sign in and use the Admin Panel to add your brands, logos, and products.

The app uses only the Supabase publishable key. Never put a service-role key in the mobile app or commit `.env.local`.

### Google Sign-In

Turn on the Google provider in Supabase (with a Google Cloud OAuth client). Google sign-in works on the web. On a phone it needs a development build with the `shoezam` scheme, because Expo Go uses a temporary address that Google cannot return to. The project is set up for it (`expo-dev-client` and `eas.json`):

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile development
```

An account that signs in only with Google has no password, so Change Password is hidden for it, and Forgot Password tells it to use Continue with Google.

## Project Structure

```text
src/
  app/         App screens and navigation routes (auth/, tabs/, and admin/ hold route groups)
  components/  Reusable interface components
  context/     Shared app state, such as the account, bag, wishlist, orders, and products
  data/        Payment provider data and the fallback product picture
  hooks/       Reusable hooks, such as catalog filters and countdowns
  lib/         Supabase client setup and image upload
  styles/      Styles grouped by screen or component
  theme/       Shared colors and visual settings
  types/       TypeScript types, grouped by area
  utils/       Shared helper functions, such as catalog filtering and price formatting
supabase/      The SQL that sets up the tables, rules, and functions
```

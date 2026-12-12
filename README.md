# ShoeZam

ShoeZam is a mobile shoe-shopping app built with Expo and React Native. You can browse shoes by brand, search the catalog, and save products to your wishlist or shopping bag.

## Why I Made This

I wanted to recreate one of my old school projects and try building it with modern tech for mobile app development. The original ShoeZam was a desktop app I made with Java, Java Swing, object-oriented programming, and Eclipse IDE. Since a footwear e-commerce app felt more suited to a website or mobile app, I decided to remake it as a mobile app.

## Features

- Sign in and create an account with Supabase Auth (email confirmation, sign out)
- Browse the shoe catalog and brand collections
- Search products by name or brand
- Filter products by brand, color, and size, and sort them by name or price
- Add products to a wishlist
- Add shoes to the shopping bag, adjust quantities, and swipe to delete
- Check out with a saved shipping address and Cash on Delivery
- View your order history
- Manage your profile (name, username, email, mobile number, and photo)
- Save, edit, and remove shipping addresses
- Save, edit, and remove sample e-wallet and card details (only a masked value is kept)
- Help Center and Terms & Privacy screens

The bag, wishlist, addresses, orders, profile, and saved payment methods are stored on the device, separately for each signed-in account, and are restored when the app reopens.

> **Project status:** This is a portfolio project, so it is not meant for real customers. Shoe and brand information and shopping data are stored locally in the app. Payments are simulated on purpose: checkout supports Cash on Delivery only, and the e-wallet and card screens never take real payment details. Dark mode, notifications, and password change are shown as "Coming soon".

## Tech Stack

- Expo SDK 58 and React Native, written in TypeScript
- Expo Router for navigation
- Supabase Auth for sign-in and registration
- AsyncStorage for data saved on the device

## Getting Started

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Set up Supabase (see **Supabase Authentication Setup** below).
3. Start the app:

   ```bash
   npx expo start
   ```

4. Open it on a phone with a development build, or in an Android emulator or iOS simulator.

Check the code with `npx expo lint` and `npx tsc --noEmit`.

## Project Structure

```text
src/
  app/         App screens and navigation routes (auth/ and tabs/ hold route groups)
  components/  Reusable interface components
  context/     Shared app state, such as the account, bag, and wishlist
  data/        Local product, brand, and payment data
  hooks/       Reusable hooks, such as saving state to the device
  lib/         Supabase client setup
  styles/      Styles grouped by screen or component
  theme/       Shared colors and visual settings
  types/       TypeScript types, grouped by area
  utils/       Shared helper functions, such as catalog filtering and price formatting
```

To add or update the sample catalog, edit the files in `src/data/`. App screens are in `src/app/`.

## Supabase Authentication Setup

1. Create a Supabase project and enable email/password authentication with email confirmation.
2. In the Supabase Auth URL configuration, allow the app callback URL `shoezam://auth/callback`.
3. Copy `.env.example` to `.env.local` and add the project URL and publishable key from the Supabase project settings. Use the `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` variable names.
4. Restart Expo after changing environment variables.

The app uses only the Supabase publishable key. Never put a service-role key in the mobile app or commit `.env.local`. Expo Go creates a temporary callback URL, so use a development build with the `shoezam` scheme for reliable email-confirmation testing.

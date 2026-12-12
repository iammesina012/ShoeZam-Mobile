import {
  getPaymentCategory,
  type PaymentProvider,
} from "@/data/paymentProviders";
import { EMAIL_PATTERN } from "@/utils/validation";

export function isCardProvider(provider: PaymentProvider) {
  return getPaymentCategory(provider) === "card";
}

export function isMobileWalletProvider(provider: PaymentProvider) {
  return provider === "GCash" || provider === "Maya";
}

export function getIdentifierLabel(provider: PaymentProvider) {
  if (isMobileWalletProvider(provider)) return "Mobile Number";
  if (provider === "PayPal") return "PayPal Email";
  if (provider === "MariBank") return "Account Number";
  return "Last 4 Digits";
}

export function getIdentifierPlaceholder(provider: PaymentProvider) {
  if (isMobileWalletProvider(provider)) return "09XXXXXXXXX";
  if (provider === "PayPal") return "name@example.com";
  if (provider === "MariBank") return "Enter account number";
  return "1234";
}

export function isValidIdentifier(
  provider: PaymentProvider,
  identifier: string,
) {
  const trimmedIdentifier = identifier.trim();

  if (provider === "PayPal") {
    return EMAIL_PATTERN.test(trimmedIdentifier);
  }

  const digits = trimmedIdentifier.replace(/\D/g, "");
  if (isCardProvider(provider)) return digits.length === 4;
  if (isMobileWalletProvider(provider)) return digits.length === 11;
  return digits.length >= 4;
}

export function maskIdentifier(provider: PaymentProvider, identifier: string) {
  const trimmedIdentifier = identifier.trim();

  if (provider === "PayPal") {
    const [username, domain] = trimmedIdentifier.split("@");
    const visibleCharacter = username.slice(0, 1);
    const hiddenCharacters = "*".repeat(Math.max(username.length - 1, 3));
    return `${visibleCharacter}${hiddenCharacters}@${domain}`;
  }

  const digits = trimmedIdentifier.replace(/\D/g, "");
  const lastFourDigits = digits.slice(-4);

  if (isCardProvider(provider) || provider === "MariBank") {
    return `**** **** **** ${lastFourDigits}`;
  }

  if (isMobileWalletProvider(provider)) {
    return `*******${lastFourDigits}`;
  }

  return `**** **** ${lastFourDigits}`;
}

import CheckoutHeader from "@/components/CheckoutHeader";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStyles } from "@/styles/terms-privacy.styles";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

type DocumentSection = {
  title: string;
  body: string;
};

const DOCUMENTS: Record<"terms" | "privacy", DocumentSection[]> = {
  terms: [
    {
      title: "Demo app",
      body:
        "ShoeZam is a portfolio demo, not a real store. The shoes, prices, and availability are only for showing how the app works.",
    },
    {
      title: "Your account",
      body:
        "You need an account to shop. You can sign up with your email and a password, or continue with Google. Keep your password to yourself.",
    },
    {
      title: "Orders and payments",
      body:
        "Orders are saved to your account, but nothing is charged or delivered. You can choose Cash on Delivery or a saved payment method, but payments are simulated. You can cancel an order while it is still Placed. An admin can see orders and change their status.",
    },
    {
      title: "Using the app",
      body:
        "Use ShoeZam lawfully. Because this is a demo, you do not need to enter your real address or phone number. Features and sample content may change.",
    },
  ],
  privacy: [
    {
      title: "What the app saves",
      body:
        "Your name, sign-in email, and profile photo (if you add one). Also your shipping addresses, bag, wishlist, orders, order notifications, and saved payment methods. If you continue with Google, Google shares your name and email with the app.",
    },
    {
      title: "Where it is stored",
      body:
        "Your information is stored online with Supabase, so it stays with your account when you sign in on another device. Your device also keeps your sign-in, a copy of your profile, and your Dark Mode choice.",
    },
    {
      title: "Who can see it",
      body:
        "Your bag, wishlist, saved addresses, and payment methods are only visible to your account in the app. Admins can see your orders, including the name, phone number, and shipping address on them. The developer who runs ShoeZam can access the stored data. A profile photo can be viewed by anyone who has its web address.",
    },
    {
      title: "Payment details",
      body:
        "Payment methods are for demonstration only. The app saves the account name and a masked identifier, not the full card or account number. Do not enter real payment details.",
    },
    {
      title: "Deleting your information",
      body:
        "You can edit and delete your saved addresses, and remove saved payment methods. Old orders keep the address they were sent to. There is no button yet to delete your whole account.",
    },
  ],
};

export default function TermsPrivacy() {
  const styles = useThemedStyles(createStyles);
  const [activeDocument, setActiveDocument] = useState<"terms" | "privacy">(
    "terms",
  );
  const isTerms = activeDocument === "terms";

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ThemedStatusBar />
      <CheckoutHeader title="Terms & Privacy" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.documentPicker}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isTerms }}
            onPress={() => setActiveDocument("terms")}
            style={[
              styles.documentButton,
              isTerms && styles.selectedDocumentButton,
            ]}
          >
            <Text
              style={[
                styles.documentButtonText,
                isTerms && styles.selectedDocumentButtonText,
              ]}
            >
              Terms of Use
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: !isTerms }}
            onPress={() => setActiveDocument("privacy")}
            style={[
              styles.documentButton,
              !isTerms && styles.selectedDocumentButton,
            ]}
          >
            <Text
              style={[
                styles.documentButtonText,
                !isTerms && styles.selectedDocumentButtonText,
              ]}
            >
              Privacy
            </Text>
          </Pressable>
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Demo app</Text>
          <Text style={styles.noticeText}>
            This explains how ShoeZam works today, in simple words. It is
            not a final legal policy.
          </Text>
        </View>

        <Text style={styles.documentTitle}>
          {isTerms ? "Terms of Use" : "Privacy Notice"}
        </Text>

        {DOCUMENTS[activeDocument].map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionBody}>{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

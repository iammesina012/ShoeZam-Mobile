import AsyncStorage from "@react-native-async-storage/async-storage";

export type GoogleMode = "login" | "register";

const KEY = "shoezam:google-intent:v1";
// An old note (for example from a cancelled sign-in) is ignored after this long.
const MAX_AGE_MS = 10 * 60 * 1000;

// On the web, Google sign-in leaves the page and comes back. Before leaving we
// note which button was pressed (Login or Register), and read it when we return.
export async function saveGoogleIntent(mode: GoogleMode) {
  await AsyncStorage.setItem(KEY, JSON.stringify({ mode, at: Date.now() }));
}

// Reads the note and removes it, so it is only used once.
export async function takeGoogleIntent(): Promise<GoogleMode | null> {
  const saved = await AsyncStorage.getItem(KEY);
  await AsyncStorage.removeItem(KEY);

  if (!saved) return null;

  try {
    const { mode, at } = JSON.parse(saved) as { mode?: unknown; at?: unknown };
    const isFresh = typeof at === "number" && Date.now() - at < MAX_AGE_MS;

    return isFresh && (mode === "login" || mode === "register") ? mode : null;
  } catch {
    return null;
  }
}

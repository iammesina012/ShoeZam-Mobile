import { getSupabaseClient, supabaseClient, supabaseConfigError } from "@/lib/supabase";
import {
  NO_ACCOUNT_ERROR,
  WRONG_CURRENT_PASSWORD_ERROR,
} from "@/utils/authErrors";
import { saveGoogleIntent, type GoogleMode } from "@/utils/googleIntent";
import type { Session } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState, Platform } from "react-native";

type AuthStatus = "loading" | "ready" | "error";

type AuthContextValue = {
  session: Session | null;
  // false for someone who signs in only with Google: they have no password to change.
  hasPassword: boolean;
  status: AuthStatus;
  initializationError: string | null;
  canRetryInitialization: boolean;
  retryInitialization: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    fullName: string,
    email: string,
    password: string,
  ) => Promise<boolean>;
  signOut: () => Promise<void>;
  // emails a 6-digit code for choosing a new password.
  sendPasswordReset: (email: string) => Promise<void>;
  // signs the person in with that code, then the app shows the new password screen.
  verifyResetCode: (email: string, code: string) => Promise<void>;
  // true if the email belongs to an account that signs in only with Google. If the check
  // cannot be made, it answers false, so the normal reset still works.
  isGoogleOnlyEmail: (email: string) => Promise<boolean>;
  resendConfirmation: (email: string) => Promise<void>;
  // true after the user enters a reset code, until they choose a new password.
  isPasswordRecovery: boolean;
  updatePassword: (newPassword: string) => Promise<void>;
  // checks the current password first, then saves the new one (Change Password screen).
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
  exchangeCodeForSession: (code: string) => Promise<void>;
  // mode says which button was pressed: only Register may create a new account.
  signInWithGoogle: (mode: GoogleMode) => Promise<void>;
  // finishes a Google sign-in on the web, using the code Google sent back.
  completeGoogleSignIn: (mode: GoogleMode, code: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>(
    supabaseClient ? "loading" : "error",
  );
  const [initializationError, setInitializationError] = useState<string | null>(
    supabaseConfigError,
  );
  const [retryCount, setRetryCount] = useState(0);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  // While true, a new Google sign-in is kept hidden from the rest of the app
  // until we know the person is registered (see completeGoogleSignIn).
  const isVerifyingGoogle = useRef(false);

  useEffect(() => {
    const client = supabaseClient;
    if (!client) return;

    let isActive = true;

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!isActive) return;
      if (isVerifyingGoogle.current && event === "SIGNED_IN") return;
      if (event === "PASSWORD_RECOVERY") setIsPasswordRecovery(true);
      if (event === "SIGNED_OUT") setIsPasswordRecovery(false);
      setSession(nextSession);
      setInitializationError(null);
      setStatus("ready");
    });

    const appStateSubscription =
      Platform.OS === "web"
        ? null
        : AppState.addEventListener("change", (nextAppState) => {
            if (nextAppState === "active") {
              void client.auth.startAutoRefresh();
            } else {
              client.auth.stopAutoRefresh();
            }
          });

    if (Platform.OS !== "web" && AppState.currentState === "active") {
      void client.auth.startAutoRefresh();
    }

    client.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isActive) return;

        if (error) {
          setInitializationError(error.message);
          setStatus("error");
          return;
        }

        setSession(data.session);
        setInitializationError(null);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (!isActive) return;

        setInitializationError(
          error instanceof Error
            ? error.message
            : "Unable to restore your Supabase session.",
        );
        setStatus("error");
      });

    return () => {
      isActive = false;
      subscription.unsubscribe();
      appStateSubscription?.remove();
    };
  }, [retryCount]);

  const retryInitialization = useCallback(() => {
    if (!supabaseClient) return;

    setInitializationError(null);
    setStatus("loading");
    setRetryCount((currentCount) => currentCount + 1);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const client = getSupabaseClient();
    const { error } = await client.auth.signInWithPassword({ email, password });

    if (error) throw error;
  }, []);

  const signUp = useCallback(
    async (fullName: string, email: string, password: string) => {
      const client = getSupabaseClient();
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: Linking.createURL("auth/callback"),
        },
      });

      if (error) throw error;

      return data.session !== null;
    },
    [],
  );

  const signOut = useCallback(async () => {
    const client = getSupabaseClient();
    const { error } = await client.auth.signOut({ scope: "local" });

    if (error) throw error;
  }, []);

  const resendConfirmation = useCallback(async (email: string) => {
    const client = getSupabaseClient();
    const { error } = await client.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: Linking.createURL("auth/callback") },
    });

    if (error) throw error;
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    const client = getSupabaseClient();
    const { error } = await client.auth.resetPasswordForEmail(email);

    if (error) throw error;
  }, []);

  const verifyResetCode = useCallback(async (email: string, code: string) => {
    const client = getSupabaseClient();
    const { error } = await client.auth.verifyOtp({
      email,
      token: code,
      type: "recovery",
    });

    if (error) throw error;
  }, []);

  const isGoogleOnlyEmail = useCallback(async (email: string) => {
    const { data, error } = await getSupabaseClient().rpc("is_google_only_email", {
      p_email: email,
    });

    if (error) {
      console.error("Unable to check the sign-in method of the email:", error);
      return false;
    }

    return data === true;
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    const client = getSupabaseClient();
    const { error } = await client.auth.updateUser({ password: newPassword });

    if (error) throw error;

    setIsPasswordRecovery(false);
  }, []);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const client = getSupabaseClient();
      const email = session?.user.email;

      if (!email) throw new Error("You need to be signed in to change your password.");

      // Supabase does not check the current password itself, so sign in again with it.
      const { error: checkError } = await client.auth.signInWithPassword({
        email,
        password: currentPassword,
      });

      if (checkError) {
        const isWrongPassword = checkError.message
          .toLowerCase()
          .includes("invalid login credentials");

        throw isWrongPassword
          ? new Error(WRONG_CURRENT_PASSWORD_ERROR)
          : checkError;
      }

      const { error } = await client.auth.updateUser({ password: newPassword });

      if (error) throw error;
    },
    [session],
  );

  const exchangeCodeForSession = useCallback(async (code: string) => {
    const client = getSupabaseClient();
    const { error } = await client.auth.exchangeCodeForSession(code);

    if (error) throw error;
  }, []);

  // Exchanges the code from Google for a session, then checks the person is
  // registered. Login only lets registered people in; Register marks the person
  // as registered. The session stays hidden until the check passes.
  const completeGoogleSignIn = useCallback(
    async (mode: GoogleMode, code: string) => {
      const client = getSupabaseClient();
      isVerifyingGoogle.current = true;

      try {
        const { data, error } = await client.auth.exchangeCodeForSession(code);
        if (error) throw error;

        const googleSession = data.session;

        try {
          const { data: profile, error: profileError } = await client
            .from("profiles")
            .select("registered")
            .eq("id", googleSession.user.id)
            .maybeSingle();

          if (profileError) throw profileError;

          if (!profile?.registered) {
            if (mode === "login") throw new Error(NO_ACCOUNT_ERROR);

            const { error: registerError } = await client
              .from("profiles")
              .upsert({ id: googleSession.user.id, registered: true });

            if (registerError) throw registerError;
          }
        } catch (checkError) {
          // never leave a session behind that has not passed the check.
          await client.auth.signOut({ scope: "local" });
          throw checkError;
        }

        isVerifyingGoogle.current = false;
        setSession(googleSession);
        setInitializationError(null);
        setStatus("ready");
      } finally {
        isVerifyingGoogle.current = false;
      }
    },
    [],
  );

  const signInWithGoogle = useCallback(
    async (mode: GoogleMode) => {
      const client = getSupabaseClient();
      const redirectTo = Linking.createURL("auth/callback");
      const isWeb = Platform.OS === "web";

      // on the web the page leaves for Google, so remember which button was pressed.
      if (isWeb) await saveGoogleIntent(mode);

      const { data, error } = await client.auth.signInWithOAuth({
        provider: "google",
        // on a phone we open Google ourselves; on the web Supabase redirects the page.
        options: { redirectTo, skipBrowserRedirect: !isWeb },
      });

      if (error) throw error;
      // on the web the page leaves for Google and returns to the auth/callback screen.
      if (isWeb) return;

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      // the user closed the browser without finishing.
      if (result.type !== "success") return;

      const { code, error_description: errorDescription } =
        Linking.parse(result.url).queryParams ?? {};

      if (typeof errorDescription === "string") throw new Error(errorDescription);
      if (typeof code !== "string") throw new Error("Google sign-in did not finish.");

      await completeGoogleSignIn(mode, code);
    },
    [completeGoogleSignIn],
  );

  // an email identity means the account has a password. A person who signed up with Google
  // and later set one with "Forgot password" gets an email identity too.
  const user = session?.user;
  const hasPassword = user?.identities
    ? user.identities.some((identity) => identity.provider === "email")
    : user?.app_metadata?.provider === "email";

  return (
    <AuthContext.Provider
      value={{
        session,
        hasPassword,
        status,
        initializationError,
        canRetryInitialization: supabaseClient !== null,
        retryInitialization,
        signIn,
        signUp,
        signOut,
        sendPasswordReset,
        verifyResetCode,
        isGoogleOnlyEmail,
        resendConfirmation,
        isPasswordRecovery,
        updatePassword,
        changePassword,
        exchangeCodeForSession,
        signInWithGoogle,
        completeGoogleSignIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}

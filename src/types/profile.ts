import type { PersistenceState } from "./persistence";

export type UserProfile = {
  fullName: string;
  photoUri: string | null;
};

export type ProfileContextType = {
  profile: UserProfile;
  updateProfile: (profile: UserProfile) => void;
  persistence: PersistenceState;
};

import type { PersistenceState } from "./persistence";

export type UserProfile = {
  fullName: string;
  // the web address of the picture saved in Supabase (a phone file only until saved).
  photoUri: string | null;
};

export type ProfileContextType = {
  profile: UserProfile;
  // true when the signed-in account has the admin role in Supabase. Only changes what
  // the screens show: the database itself refuses admin actions from anyone else.
  isAdmin: boolean;
  // saves the name and picture to Supabase; throws if the save fails.
  // newPhotoBase64 is the data of a newly chosen picture; it is uploaded before saving.
  updateProfile: (
    profile: UserProfile,
    newPhotoBase64?: string | null,
  ) => Promise<void>;
  persistence: PersistenceState;
};

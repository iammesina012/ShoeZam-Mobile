import type { PictureFile } from "@/types";
import * as ImagePicker from "expo-image-picker";

// the storage buckets accept files up to 5 MB (see supabase/products.sql).
const MAX_PICTURE_BYTES = 5 * 1024 * 1024;

type PickResult =
  | { status: "picked"; uri: string; picture: PictureFile }
  | { status: "cancelled" }
  // a message that can be shown on the screen as it is.
  | { status: "error"; message: string };

// Checks the first bytes of the picture against the type it claims to be.
function hasSignature(base64: string, mimeType: PictureFile["mimeType"]) {
  const start = atob(base64.slice(0, 16));

  if (mimeType === "image/png") return start.startsWith("\x89PNG");
  if (mimeType === "image/jpeg") return start.startsWith("\xFF\xD8");

  return start.startsWith("RIFF") && start.slice(8, 12) === "WEBP";
}

// Opens the photo library and checks the chosen picture (type and size).
export async function pickPicture(): Promise<PickResult> {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      // no cropping and no compression, so the whole picture and its transparent
      // background are kept exactly as the file is.
      quality: 1,
      base64: true,
    });

    if (result.canceled) return { status: "cancelled" };

    const { uri, mimeType, fileSize, base64 } = result.assets[0];

    if (
      mimeType !== "image/jpeg" &&
      mimeType !== "image/png" &&
      mimeType !== "image/webp"
    ) {
      return { status: "error", message: "Please choose a JPEG, PNG or WEBP picture." };
    }

    if (fileSize && fileSize > MAX_PICTURE_BYTES) {
      return {
        status: "error",
        message: "That picture is too large. Please choose one under 5 MB.",
      };
    }

    // the first bytes of a file say what it really is. This catches a picture that was
    // turned into another format on the way (a PNG becoming a JPEG loses its see-through
    // background).
    if (!base64 || !hasSignature(base64, mimeType)) {
      return {
        status: "error",
        message: "We couldn't read that picture as it is. Please try another one.",
      };
    }

    return { status: "picked", uri, picture: { base64, mimeType } };
  } catch (error) {
    console.error("Unable to select a picture:", error);

    return {
      status: "error",
      message: "We couldn't open your photos. Please try again.",
    };
  }
}

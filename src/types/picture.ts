// A picture chosen from the photo library, as base64 text. It is chosen without any
// compression, so a PNG with a see-through background stays a PNG (a compressed picture
// becomes a JPEG, which turns the see-through parts black).
export type PictureFile = {
  base64: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
};

const PHOTO_SIZE = 512;
const MAX_FILE_BYTES = 15 * 1024 * 1024;

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Why this file can't be used, or null if it's fine.
export function checkPhotoFile(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type)) {
    return "Please choose a JPG, PNG or WebP photo.";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "That photo is over 15 MB. Please choose a smaller one.";
  }
  return null;
}

// Cuts the middle square out of the photo and makes it a small JPEG.
// Redrawing also drops hidden details, such as where the photo was taken.
export async function shrinkPhoto(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);

  try {
    const side = Math.min(image.width, image.height);
    const size = Math.min(side, PHOTO_SIZE);

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas isn't available");

    // JPEG has no transparency; without this, see-through parts turn black.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, size, size);
    context.imageSmoothingQuality = "high";
    context.drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      size,
      size,
    );

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error("Couldn't make a JPEG")),
        "image/jpeg",
        0.85,
      ),
    );
  } finally {
    image.close();
  }
}

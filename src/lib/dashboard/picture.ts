const WIDEST = 1600;
const MOST_BYTES = 2 * 1024 * 1024;
const QUALITIES = [0.84, 0.7, 0.55];

/** Not every browser can write WebP. Then it gives a PNG without a word, and JPEG is the better choice. */
async function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  for (const type of ["image/webp", "image/jpeg"]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality));
    if (blob?.type === type) return blob;
  }
  return null;
}

export interface SmallerPicture {
  blob: Blob;
  width: number;
  height: number;
}

/** Makes a picture small enough for the website, upright as the camera held it. Null when the browser cannot read it. */
export async function makeSmaller(file: Blob): Promise<SmallerPicture | null> {
  let picture: ImageBitmap;
  try {
    picture = await createImageBitmap(file);
  } catch {
    return null;
  }
  const scale = Math.min(1, WIDEST / picture.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d");
  if (!context) return null;
  // JPEG has no transparency and would turn it black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  for (const quality of QUALITIES) {
    const blob = await toBlob(canvas, quality);
    if (blob && blob.size <= MOST_BYTES) return { blob, width: canvas.width, height: canvas.height };
  }
  return null;
}

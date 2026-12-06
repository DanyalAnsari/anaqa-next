import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_ROOT = path.join(process.cwd(), "public");

export interface ImageOptimizationOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: "webp" | "jpeg" | "png" | "avif";
}

export async function savePublicFile(
  buffer: Buffer,
  subfolder: string,
  fileName: string,
): Promise<{ url: string; absolutePath: string }> {
  const dir = path.join(PUBLIC_ROOT, subfolder);
  await fs.mkdir(dir, { recursive: true });

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = path.join(dir, safeName);
  await fs.writeFile(filePath, buffer);

  return {
    url: `/${subfolder}/${safeName}`,
    absolutePath: filePath,
  };
}

export async function saveOptimizedImage(
  buffer: Buffer,
  subfolder: string,
  fileNameWithoutExt: string,
  options: ImageOptimizationOptions = {},
): Promise<{ url: string; absolutePath: string; width: number; height: number; format: string }> {
  const {
    maxWidth = 1600,
    maxHeight,
    quality = 82,
    format = "webp",
  } = options;

  const dir = path.join(PUBLIC_ROOT, subfolder);
  await fs.mkdir(dir, { recursive: true });

  let pipeline = sharp(buffer)
    .rotate() // Auto-orient based on EXIF
    .resize({
      width: maxWidth,
      height: maxHeight,
      withoutEnlargement: true,
      fit: "inside",
    });

  if (format === "webp") {
    pipeline = pipeline.webp({ quality });
  } else if (format === "avif") {
    pipeline = pipeline.avif({ quality });
  } else if (format === "jpeg") {
    pipeline = pipeline.jpeg({ quality, mozjpeg: true });
  } else if (format === "png") {
    pipeline = pipeline.png({ quality });
  }

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

  const safeBaseName = fileNameWithoutExt.replace(/[^a-zA-Z0-9_-]/g, "_");
  const finalFileName = `${safeBaseName}.${format}`;
  const filePath = path.join(dir, finalFileName);

  await fs.writeFile(filePath, data);

  return {
    url: `/${subfolder}/${finalFileName}`,
    absolutePath: filePath,
    width: info.width,
    height: info.height,
    format: info.format,
  };
}

export async function deletePublicFile(publicUrl: string): Promise<void> {
  if (!publicUrl || !publicUrl.startsWith("/")) return;

  const normalized = path.normalize(publicUrl).replace(/^(\.\.[\/\\])+/, "");
  const fullPath = path.resolve(PUBLIC_ROOT, `.${normalized}`);

  // Prevent directory traversal outside of PUBLIC_ROOT
  if (!fullPath.startsWith(PUBLIC_ROOT + path.sep)) {
    console.warn("Attempted path traversal deletion:", publicUrl);
    return;
  }

  try {
    await fs.unlink(fullPath);
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
      console.warn("Could not delete file:", fullPath, err);
    }
  }
}

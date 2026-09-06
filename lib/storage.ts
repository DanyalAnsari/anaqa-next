import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

const PUBLIC_ROOT = path.join(process.cwd(), "public");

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

export async function deletePublicFile(publicUrl: string): Promise<void> {
  if (!publicUrl || !publicUrl.startsWith("/")) return;

  // Normalize and guard against path traversal
  const normalized = path.normalize(publicUrl).replace(/^(\.\.[\/\\])+/, "");
  const fullPath = path.join(PUBLIC_ROOT, normalized);

  try {
    await fs.unlink(fullPath);
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
      console.warn("Could not delete file:", fullPath, err);
    }
  }
}

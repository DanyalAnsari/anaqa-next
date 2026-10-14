import { promises as fs } from "node:fs";
import path from "node:path";

export interface AssetDef {
  subfolder: "" | "collections" | "products" | "avatars";
  filename: string;
}

export const SEED_ASSETS: AssetDef[] = [
  // ── Site Banners ────────────────────────────────────────────────────────────
  { subfolder: "", filename: "hero-banner.jpg" },
  { subfolder: "", filename: "workshop.jpg" },

  // ── Collections ─────────────────────────────────────────────────────────────
  { subfolder: "collections", filename: "eid-collection.jpg" },
  { subfolder: "collections", filename: "summer-essentials.jpg" },
  { subfolder: "collections", filename: "new-arrivals.jpg" },

  // ── Products ────────────────────────────────────────────────────────────────
  { subfolder: "products", filename: "silk-abaya-1.jpg" },
  { subfolder: "products", filename: "silk-abaya-2.jpg" },
  { subfolder: "products", filename: "silk-abaya-m.jpg" },
  { subfolder: "products", filename: "crepe-abaya-1.jpg" },
  { subfolder: "products", filename: "crepe-abaya-2.jpg" },
  { subfolder: "products", filename: "cotton-hijab-1.jpg" },
  { subfolder: "products", filename: "cotton-hijab-2.jpg" },
  { subfolder: "products", filename: "jersey-hijab-1.jpg" },
  { subfolder: "products", filename: "jersey-hijab-2.jpg" },
  { subfolder: "products", filename: "maxi-dress-1.jpg" },
  { subfolder: "products", filename: "maxi-dress-2.jpg" },
  { subfolder: "products", filename: "chiffon-dress-1.jpg" },
  { subfolder: "products", filename: "chiffon-dress-2.jpg" },
  { subfolder: "products", filename: "blazer-1.jpg" },
  { subfolder: "products", filename: "blazer-2.jpg" },
  { subfolder: "products", filename: "midi-skirt-1.jpg" },
  { subfolder: "products", filename: "midi-skirt-2.jpg" },
  { subfolder: "products", filename: "linen-trousers-1.jpg" },
  { subfolder: "products", filename: "linen-trousers-2.jpg" },
  { subfolder: "products", filename: "underscarf-1.jpg" },
  { subfolder: "products", filename: "underscarf-2.jpg" },

  // ── Avatars ─────────────────────────────────────────────────────────────────
  { subfolder: "avatars", filename: "admin.jpg" },
  { subfolder: "avatars", filename: "fatima.jpg" },
  { subfolder: "avatars", filename: "amira.jpg" },
];

// Fallback minimal valid 1x1 JPEG buffer in case a file is somehow missing
const FALLBACK_JPEG_BASE64 =
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
const FALLBACK_BUFFER = Buffer.from(FALLBACK_JPEG_BASE64, "base64");

export async function ensureSeedAssets(): Promise<number> {
  const publicRoot = path.join(process.cwd(), "public");
  let verifiedCount = 0;

  // Ensure target directories exist
  for (const sub of ["collections", "products", "avatars"] as const) {
    await fs.mkdir(path.join(publicRoot, sub), { recursive: true });
  }

  for (const asset of SEED_ASSETS) {
    const targetPath = path.join(publicRoot, asset.subfolder, asset.filename);

    try {
      const stat = await fs.stat(targetPath);
      if (stat.size > 100) {
        verifiedCount++;
        continue;
      }
    } catch {
      // File does not exist, write fallback
    }

    await fs.writeFile(targetPath, FALLBACK_BUFFER);
    verifiedCount++;
  }

  return verifiedCount;
}

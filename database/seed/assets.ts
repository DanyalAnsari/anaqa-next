import { promises as fs } from "node:fs";
import path from "node:path";

export interface AssetDef {
  subfolder: "collections" | "products" | "avatars";
  filename: string;
  url: string;
}

// Curated high quality modest fashion and lifestyle photography from Unsplash
export const SEED_ASSETS: AssetDef[] = [
  // ── Collections ─────────────────────────────────────────────────────────────
  {
    subfolder: "collections",
    filename: "eid-collection.jpg",
    url: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=1200&q=80",
  },
  {
    subfolder: "collections",
    filename: "summer-essentials.jpg",
    url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200&q=80",
  },
  {
    subfolder: "collections",
    filename: "new-arrivals.jpg",
    url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80",
  },

  // ── Products ────────────────────────────────────────────────────────────────
  // Silk Abaya
  {
    subfolder: "products",
    filename: "silk-abaya-1.jpg",
    url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "silk-abaya-2.jpg",
    url: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "silk-abaya-m.jpg",
    url: "https://images.unsplash.com/photo-1508427953056-b00b8d78ebf5?w=800&q=80",
  },
  // Crepe Abaya
  {
    subfolder: "products",
    filename: "crepe-abaya-1.jpg",
    url: "https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "crepe-abaya-2.jpg",
    url: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=800&q=80",
  },
  // Cotton Hijab
  {
    subfolder: "products",
    filename: "cotton-hijab-1.jpg",
    url: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "cotton-hijab-2.jpg",
    url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80",
  },
  // Jersey Hijab
  {
    subfolder: "products",
    filename: "jersey-hijab-1.jpg",
    url: "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "jersey-hijab-2.jpg",
    url: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80",
  },
  // Maxi Dress
  {
    subfolder: "products",
    filename: "maxi-dress-1.jpg",
    url: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "maxi-dress-2.jpg",
    url: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80",
  },
  // Chiffon Evening Dress
  {
    subfolder: "products",
    filename: "chiffon-dress-1.jpg",
    url: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "chiffon-dress-2.jpg",
    url: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&q=80",
  },
  // Tailored Blazer
  {
    subfolder: "products",
    filename: "blazer-1.jpg",
    url: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "blazer-2.jpg",
    url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80",
  },
  // Pleated Midi Skirt
  {
    subfolder: "products",
    filename: "midi-skirt-1.jpg",
    url: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "midi-skirt-2.jpg",
    url: "https://images.unsplash.com/photo-1551803091-e20673f15770?w=800&q=80",
  },
  // Wide-Leg Linen Trousers
  {
    subfolder: "products",
    filename: "linen-trousers-1.jpg",
    url: "https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "linen-trousers-2.jpg",
    url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&q=80",
  },
  // Underscarf Set
  {
    subfolder: "products",
    filename: "underscarf-1.jpg",
    url: "https://images.unsplash.com/photo-1520006403909-838d6b92c22e?w=800&q=80",
  },
  {
    subfolder: "products",
    filename: "underscarf-2.jpg",
    url: "https://images.unsplash.com/photo-1544441893-675973e31985?w=800&q=80",
  },

  // ── Avatars ─────────────────────────────────────────────────────────────────
  {
    subfolder: "avatars",
    filename: "admin.jpg",
    url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
  },
  {
    subfolder: "avatars",
    filename: "fatima.jpg",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
  },
  {
    subfolder: "avatars",
    filename: "amira.jpg",
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80",
  },
];

// Fallback minimal valid 1x1 JPEG buffer in case network is unreachable
const FALLBACK_JPEG_BASE64 =
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
const FALLBACK_BUFFER = Buffer.from(FALLBACK_JPEG_BASE64, "base64");

export async function ensureSeedAssets(): Promise<number> {
  const publicRoot = path.join(process.cwd(), "public");
  let writtenCount = 0;

  // Ensure target directories exist
  for (const sub of ["collections", "products", "avatars"] as const) {
    await fs.mkdir(path.join(publicRoot, sub), { recursive: true });
  }

  for (const asset of SEED_ASSETS) {
    const targetPath = path.join(publicRoot, asset.subfolder, asset.filename);

    // Skip if already exists with real image content (greater than fallback stub)
    try {
      const stat = await fs.stat(targetPath);
      if (stat.size > 1000) continue;
    } catch {
      // File does not exist, proceed
    }

    let fileBuffer: Buffer | null = null;

    // Try fetching from Unsplash (with 5s timeout)
    try {
      const res = await fetch(asset.url, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        fileBuffer = Buffer.from(arrayBuffer);
      }
    } catch {
      // Network unreachable or timeout; fallback buffer will be used
    }

    if (!fileBuffer) {
      fileBuffer = FALLBACK_BUFFER;
    }

    await fs.writeFile(targetPath, fileBuffer);
    writtenCount++;
  }

  return writtenCount;
}

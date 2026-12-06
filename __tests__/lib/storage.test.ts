import { describe, it, expect, vi, beforeEach } from "vitest";
import path from "node:path";
import { promises as fs } from "node:fs";
import { deletePublicFile } from "@/lib/storage";

describe("Issue N17: Storage directory traversal & PUBLIC_ROOT + path.sep", () => {
  const PUBLIC_ROOT = path.join(process.cwd(), "public");

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not unlink PUBLIC_ROOT itself when given root publicUrl '/'", async () => {
    const unlinkSpy = vi.spyOn(fs, "unlink").mockResolvedValue(undefined);

    await deletePublicFile("/");

    expect(unlinkSpy).not.toHaveBeenCalled();
  });

  it("does not unlink PUBLIC_ROOT when given '/.'", async () => {
    const unlinkSpy = vi.spyOn(fs, "unlink").mockResolvedValue(undefined);

    await deletePublicFile("/.");

    expect(unlinkSpy).not.toHaveBeenCalled();
  });

  it("correctly unlinks valid file inside PUBLIC_ROOT", async () => {
    const unlinkSpy = vi.spyOn(fs, "unlink").mockResolvedValue(undefined);
    const validUrl = "/avatars/test-image.webp";
    const expectedPath = path.resolve(PUBLIC_ROOT, "avatars", "test-image.webp");

    await deletePublicFile(validUrl);

    expect(unlinkSpy).toHaveBeenCalledWith(expectedPath);
  });
});

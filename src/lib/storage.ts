import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { getEnvConfig } from "@/lib/env";

export async function uploadAssetFile(file: File): Promise<{
  url: string;
  provider: string;
}> {
  const cfg = getEnvConfig();
  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeName}`;

  if (
    cfg.storageProvider === "cloudinary" &&
    cfg.cloudinaryCloudName &&
    cfg.cloudinaryApiKey &&
    cfg.cloudinaryApiSecret
  ) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "strioveda";
    const signatureBase = `folder=${folder}&timestamp=${timestamp}${cfg.cloudinaryApiSecret}`;
    const signature = crypto
      .createHash("sha1")
      .update(signatureBase)
      .digest("hex");

    const formData = new FormData();
    formData.append("file", new Blob([buffer], { type: file.type }), safeName);
    formData.append("api_key", cfg.cloudinaryApiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cfg.cloudinaryCloudName}/image/upload`,
      { method: "POST", body: formData }
    );

    if (!res.ok) {
      throw new Error(`Cloudinary upload failed (${res.status})`);
    }
    const json = (await res.json()) as { secure_url: string };
    return { url: json.secure_url, provider: "cloudinary" };
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  const destination = path.join(uploadDir, uniqueName);
  await fs.writeFile(destination, buffer);

  return {
    url: `/uploads/${uniqueName}`,
    provider: "local",
  };
}

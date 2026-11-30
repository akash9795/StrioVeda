import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { uploadAssetFile } from "@/lib/storage";

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image uploads are supported" },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Maximum file size is 5 MB" },
        { status: 400 }
      );
    }

    const uploaded = await uploadAssetFile(file);
    return NextResponse.json({ success: true, ...uploaded });
  } catch (error) {
    return handleApiError(error, "Image upload failed");
  }
}

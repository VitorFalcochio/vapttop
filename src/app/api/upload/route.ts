import fs from "node:fs/promises";
import path from "node:path";

import { auth } from "@/auth";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "SELLER" && session.user.role !== "ADMIN")) {
    return Response.json({ message: "Não autorizado" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return Response.json({ message: "Arquivo não enviado" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const fileName = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const uploadPath = path.join(process.cwd(), "public", "uploads", fileName);

  await fs.writeFile(uploadPath, buffer);

  return Response.json({ url: `/uploads/${fileName}` });
}


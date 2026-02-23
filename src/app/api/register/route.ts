import { NextResponse } from "next/server";

import { registerUser } from "@/modules/auth/application/register-user";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const user = await registerUser(body);
    return NextResponse.json({ id: user.id, email: user.email });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao cadastrar";
    return NextResponse.json({ message }, { status: 400 });
  }
}


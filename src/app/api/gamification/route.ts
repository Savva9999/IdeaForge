import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { getUserGamification } from "@/lib/gamification";

export async function GET() {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const gamification = await getUserGamification(session.user.id);

    return NextResponse.json(gamification);
  } catch (error) {
    console.error("Gamification API error:", error);

    return NextResponse.json(
      { error: "Не удалось загрузить игровой прогресс" },
      { status: 500 }
    );
  }
}
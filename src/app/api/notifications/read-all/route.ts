import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export async function PATCH() {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    await prisma.notification.updateMany({
      where: {
        userId: session.user.id,
        read: false
      },
      data: {
        read: true
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Mark all notifications error:", error);

    return NextResponse.json(
      { error: "Не удалось обновить уведомления" },
      { status: 500 }
    );
  }
}
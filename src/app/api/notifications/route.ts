import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50
      }),
      prisma.notification.count({
        where: { userId, read: false }
      })
    ]);

    return NextResponse.json({
      notifications,
      unreadCount
    });
  } catch (error) {
    console.error("Notifications loading error:", error);

    return NextResponse.json(
      { error: "Не удалось загрузить уведомления" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    await prisma.notification.deleteMany({
      where: { userId: session.user.id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notifications clearing error:", error);

    return NextResponse.json(
      { error: "Не удалось очистить уведомления" },
      { status: 500 }
    );
  }
}
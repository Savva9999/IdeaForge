import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const result = await prisma.notification.updateMany({
      where: {
        id,
        userId: session.user.id
      },
      data: {
        read: true
      }
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Уведомление не найдено" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notification update error:", error);

    return NextResponse.json(
      { error: "Не удалось обновить уведомление" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const result = await prisma.notification.deleteMany({
      where: {
        id,
        userId: session.user.id
      }
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Уведомление не найдено" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notification deletion error:", error);

    return NextResponse.json(
      { error: "Не удалось удалить уведомление" },
      { status: 500 }
    );
  }
}
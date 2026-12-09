import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

function getImageMimeType(buffer: Uint8Array): string | null {
  // JPEG
  if (
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }

  // WebP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    if (!session) {
      return NextResponse.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("avatar");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Изображение не выбрано" },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "Файл пустой" },
        { status: 400 }
      );
    }

    if (file.size > MAX_AVATAR_SIZE) {
      return NextResponse.json(
        { error: "Максимальный размер изображения — 2 МБ" },
        { status: 400 }
      );
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const mimeType = getImageMimeType(buffer);

    if (!mimeType) {
      return NextResponse.json(
        { error: "Поддерживаются только JPG, PNG и WebP" },
        { status: 400 }
      );
    }

    const base64 = Buffer.from(buffer).toString("base64");
    const image = `data:${mimeType};base64,${base64}`;

    await prisma.user.update({
      where: {
        id: session.user.id
      },
      data: {
        image
      }
    });

    return NextResponse.json({
      success: true,
      image
    });
  } catch (error) {
    console.error("Ошибка загрузки аватара:", error);

    return NextResponse.json(
      { error: "Не удалось сохранить изображение" },
      { status: 500 }
    );
  }
}
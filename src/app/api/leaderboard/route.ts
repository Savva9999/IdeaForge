import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        image: true,
        gamification: {
          select: {
            totalXp: true
          }
        },
        ideaProjects: {
          where: {
            status: "published"
          },
          select: {
            id: true
          }
        }
      }
    });

    const leaderboard = users.map((user) => {
      const totalXp = user.gamification?.totalXp ?? 0;

      const level =
        1 + Math.floor(
          (Math.sqrt(841 + 4 * totalXp) - 29) / 2
        );

      return {
        id: user.id,
        name: user.name,
        image: user.image,
        xp: totalXp,
        level,
        publishedIdeas: user.ideaProjects.length
      };
    });

    return NextResponse.json({
      users: leaderboard,
      currentUserId: session?.user.id ?? null
    });
  } catch (error) {
    console.error("Leaderboard API error:", error);

    return NextResponse.json(
      { error: "Не удалось загрузить рейтинг участников" },
      { status: 500 }
    );
  }
}
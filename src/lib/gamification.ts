import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { achievementConfigs } from "@/config/achievements";

const XP_PER_LEVEL = 1000;

export function getLevelFromXp(totalXp: number) {
  const safeXp = Math.max(0, totalXp);
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentXp = safeXp % XP_PER_LEVEL;

  return {
    level,
    title: getLevelTitle(level),
    currentXp,
    nextLevelXp: XP_PER_LEVEL,
    totalXp: safeXp
  };
}

function getLevelTitle(level: number) {
  if (level >= 50) return "Легенда";
  if (level >= 40) return "Мастер";
  if (level >= 30) return "Эксперт";
  if (level >= 20) return "Ветеран";
  if (level >= 10) return "Профессионал";
  if (level >= 5) return "Исследователь";

  return "Новичок";
}

/**
 * Увеличивает прогресс достижения и начисляет XP
 * за каждый впервые открытый уровень.
 *
 * Вызывать только внутри prisma.$transaction().
 */
export async function updateAchievementProgress(
  tx: Prisma.TransactionClient,
  userId: string,
  achievementId: string,
  amount = 1
) {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("Некорректное значение прогресса");
  }

  const config = achievementConfigs.find(
    (item) => item.id === achievementId
  );

  if (!config) {
    throw new Error(`Достижение не найдено: ${achievementId}`);
  }

  await tx.$queryRaw`
    SELECT 1::int
    WHERE pg_advisory_xact_lock(
        hashtext(${userId}),
        hashtext(${achievementId})
    ) IS NULL
    `;

  const gamification = await tx.userGamification.upsert({
    where: { userId },
    create: { userId },
    update: {}
  });

  const existingProgress = await tx.userAchievement.findUnique({
    where: {
      userId_achievementId: {
        userId,
        achievementId
      }
    }
  });

  const previousProgress = existingProgress?.progress ?? 0;

  const newProgress = previousProgress + amount;

  const reachedTiers = config.tiers.filter(
    (tier) =>
      previousProgress < tier.target &&
      newProgress >= tier.target
  );

  let xpAwarded = 0;

  for (const tier of reachedTiers) {
    const reward = await tx.achievementReward.createMany({
      data: [
        {
          userGamificationId: gamification.id,
          achievementId: config.id,
          tierLevel: tier.level,
          xpReward: tier.xpReward
        }
      ],
      skipDuplicates: true
    });

    if (reward.count > 0) {
      xpAwarded += tier.xpReward;
    }
  }

  const newLevel = Math.max(
    existingProgress?.currentLevel ?? 0,
    ...config.tiers
      .filter((tier) => newProgress >= tier.target)
      .map((tier) => tier.level)
  );

  const isUnlocked = newLevel >= config.tiers.length;

  const wasUnlocked =
    (existingProgress?.currentLevel ?? 0) >= config.tiers.length;

  const newlyUnlocked = !wasUnlocked && isUnlocked;

  await tx.userAchievement.upsert({
    where: {
      userId_achievementId: {
        userId,
        achievementId
      }
    },
    create: {
        userId,
        userGamificationId: gamification.id,
        achievementId,
        currentLevel: newLevel,
        progress: newProgress,
        unlockedAt: isUnlocked ? new Date() : null
    },
    update: {
        userGamificationId: gamification.id,
        currentLevel: newLevel,
        progress: newProgress,
        ...(isUnlocked
            ? {
                unlockedAt:
                existingProgress?.unlockedAt ?? new Date()
            }
            : {})
    }
  });

  let totalXpAwarded = xpAwarded;

    if (xpAwarded > 0) {
    await tx.userGamification.update({
        where: {
        id: gamification.id
        },
        data: {
        totalXp: {
            increment: xpAwarded
        }
        }
    });
    }
    
    if (
        newlyUnlocked &&
        achievementId !== "achievement-collector" &&
        achievementId !== "ideaforge-legend"
    ) {
        const collectorResult = await updateAchievementProgress(
        tx,
        userId,
        "achievement-collector",
        1
        );

        totalXpAwarded += collectorResult.xpAwarded;

        const legendResult = await updateAchievementProgress(
        tx,
        userId,
        "ideaforge-legend",
        1
        );

        totalXpAwarded += legendResult.xpAwarded;
    }

  return {
    achievementId,
    progress: newProgress,
    currentLevel: newLevel,
    xpAwarded: totalXpAwarded,
    unlocked: isUnlocked
  };
}


export async function getUserGamification(userId: string) {
  const data = await prisma.userGamification.upsert({
    where: { userId },
    create: { userId },
    update: {}
  });

  await prisma.userAchievement.updateMany({
    where: {
      userId,
      userGamificationId: null
    },
    data: {
      userGamificationId: data.id
    }
  });

  await prisma.$transaction(async (tx) => {
    const completedAchievements = await tx.userAchievement.findMany({
      where: {
        userId,
        achievementId: {
          notIn: [
            "achievement-collector",
            "ideaforge-legend"
          ]
        }
      }
    });

    const completedCount = completedAchievements.filter((progress) => {
      const config = achievementConfigs.find(
        (item) => item.id === progress.achievementId
      );

      return (
        config !== undefined &&
        progress.currentLevel >= config.tiers.length
      );
    }).length;

    const specialAchievements = [
      "achievement-collector",
      "ideaforge-legend"
    ];

    for (const achievementId of specialAchievements) {
      await tx.$queryRaw`
        SELECT 1::int
        WHERE pg_advisory_xact_lock(
            hashtext(${userId}),
            hashtext(${achievementId})
        ) IS NULL
        `;

      const existing = await tx.userAchievement.findUnique({
        where: {
          userId_achievementId: {
            userId,
            achievementId
          }
        }
      });

      const currentProgress = existing?.progress ?? 0;
      const missingProgress = completedCount - currentProgress;

      if (missingProgress > 0) {
        await updateAchievementProgress(
          tx,
          userId,
          achievementId,
          missingProgress
        );
      }
    }
  });

  const [
    userAchievements,
    publishedIdeas,
    receivedLikes,
    commentsWritten
  ] = await Promise.all([
    prisma.userAchievement.findMany({
      where: {
        userGamificationId: data.id
      }
    }),

    prisma.ideaProject.count({
      where: {
        userId,
        status: "published"
      }
    }),

    prisma.projectLike.count({
      where: {
        project: {
          userId,
          status: "published"
        }
      }
    }),

    prisma.projectComment.count({
      where: {
        userId
      }
    })
  ]);

  const level = getLevelFromXp(data.totalXp);

  const achievements = achievementConfigs.map((config) => {
    const progress = userAchievements.find(
      (item) => item.achievementId === config.id
    );

    const currentLevel = progress?.currentLevel ?? 0;
    const currentTier = config.tiers[currentLevel];

    return {
      ...config,
      type:
        config.tiers.length === 1
          ? "single" as const
          : "progressive" as const,
      currentLevel,
      progress: progress?.progress ?? 0,
      target:
        currentTier?.target ??
        config.tiers.at(-1)?.target ??
        0,
      xpReward: currentTier?.xpReward ?? 0,
      unlocked: currentLevel >= config.tiers.length,
      unlockedAt: progress?.unlockedAt?.toISOString()
    };
  });

  return {
    level,
    achievements,
    missions: [],
    stats: {
      publishedIdeas,
      receivedLikes,
      commentsWritten,
      collaborations: 0
    }
  };
}
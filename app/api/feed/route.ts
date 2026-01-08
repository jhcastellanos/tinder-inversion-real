import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get current user profile and preferences
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        profile: true,
        preferences: true,
      },
    });

    if (!currentUser?.profile || !currentUser?.preferences) {
      return NextResponse.json({ profiles: [] });
    }

    const { profile, preferences } = currentUser;

    // Get IDs of users already decided upon
    const decisions = await prisma.decision.findMany({
      where: { fromUserId: session.user.id },
      select: { toUserId: true },
    });
    const decidedUserIds = decisions.map((d) => d.toUserId);

    // Build compatibility filters
    const genderFilter: any = {};
    if (preferences.interest === 'MEN') {
      genderFilter.gender = 'MALE';
    } else if (preferences.interest === 'WOMEN') {
      genderFilter.gender = 'FEMALE';
    }

    // Find compatible profiles
    const compatibleProfiles = await prisma.profile.findMany({
      where: {
        userId: {
          notIn: [...decidedUserIds, session.user.id],
        },
        profileComplete: true,
        age: {
          gte: preferences.minAge,
          lte: preferences.maxAge,
        },
        ...genderFilter,
        user: {
          isActive: true,
          preferences: {
            intention: preferences.intention,
            // Check if they're interested in current user's gender
            OR: [
              { interest: 'EVERYONE' },
              profile.gender === 'MALE' ? { interest: 'MEN' } : {},
              profile.gender === 'FEMALE' ? { interest: 'WOMEN' } : {},
            ],
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            isActive: true,
          },
        },
      },
      take: 20,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ profiles: compatibleProfiles });
  } catch (error) {
    console.error('Error fetching feed:', error);
    return NextResponse.json(
      { error: 'Error al obtener perfiles' },
      { status: 500 }
    );
  }
}

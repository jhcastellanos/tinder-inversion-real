import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { toUserId, isLike } = await req.json();

    // Create decision
    const decision = await prisma.decision.create({
      data: {
        fromUserId: session.user.id,
        toUserId,
        isLike,
      },
    });

    // Check for mutual like (match)
    let match = null;
    if (isLike) {
      const reciprocalLike = await prisma.decision.findFirst({
        where: {
          fromUserId: toUserId,
          toUserId: session.user.id,
          isLike: true,
        },
      });

      if (reciprocalLike) {
        // Create match with ordered IDs
        const [user1Id, user2Id] = [session.user.id, toUserId].sort();
        
        match = await prisma.match.create({
          data: {
            user1Id,
            user2Id,
            conversation: {
              create: {},
            },
          },
          include: {
            conversation: true,
          },
        });
      }
    }

    return NextResponse.json({ decision, match });
  } catch (error) {
    console.error('Error creating decision:', error);
    return NextResponse.json(
      { error: 'Error al procesar decisión' },
      { status: 500 }
    );
  }
}

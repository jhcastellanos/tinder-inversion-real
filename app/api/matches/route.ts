import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { user1Id: session.user.id },
          { user2Id: session.user.id },
        ],
      },
      include: {
        user1: {
          include: {
            profile: true,
          },
        },
        user2: {
          include: {
            profile: true,
          },
        },
        conversation: {
          include: {
            messages: {
              orderBy: {
                createdAt: 'desc',
              },
              take: 1,
              include: {
                readReceipts: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Add unread count for each match
    const matchesWithUnread = await Promise.all(
      matches.map(async (match) => {
        const otherUser =
          match.user1Id === session.user.id ? match.user2 : match.user1;

        if (!match.conversation) {
          return {
            ...match,
            otherUser,
            unreadCount: 0,
          };
        }

        const unreadCount = await prisma.message.count({
          where: {
            conversationId: match.conversation.id,
            senderId: { not: session.user.id },
            readReceipts: {
              none: {
                userId: session.user.id,
              },
            },
          },
        });

        return {
          ...match,
          otherUser,
          unreadCount,
        };
      })
    );

    return NextResponse.json({ matches: matchesWithUnread });
  } catch (error) {
    console.error('Error fetching matches:', error);
    return NextResponse.json(
      { error: 'Error al obtener matches' },
      { status: 500 }
    );
  }
}

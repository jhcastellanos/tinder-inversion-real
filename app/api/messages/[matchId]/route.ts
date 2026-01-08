import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import Pusher from 'pusher';

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_APP_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
});

export async function GET(
  req: NextRequest,
  { params }: { params: { matchId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const match = await prisma.match.findUnique({
      where: { id: params.matchId },
      include: {
        conversation: {
          include: {
            messages: {
              include: {
                sender: {
                  include: {
                    profile: true,
                  },
                },
                readReceipts: true,
              },
              orderBy: {
                createdAt: 'asc',
              },
            },
          },
        },
      },
    });

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 });
    }

    // Verify user is part of this match
    if (match.user1Id !== session.user.id && match.user2Id !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ messages: match.conversation?.messages || [] });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { error: 'Error al obtener mensajes' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { matchId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content } = await req.json();

    // Verify match exists and user is part of it
    const match = await prisma.match.findUnique({
      where: { id: params.matchId },
      include: {
        conversation: true,
        user1: { include: { profile: true } },
        user2: { include: { profile: true } },
      },
    });

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 });
    }

    if (match.user1Id !== session.user.id && match.user2Id !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check if both users are active
    const sender = match.user1Id === session.user.id ? match.user1 : match.user2;
    const recipient = match.user1Id === session.user.id ? match.user2 : match.user1;

    if (!sender || !recipient) {
      return NextResponse.json(
        { error: 'No se puede enviar mensaje' },
        { status: 403 }
      );
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        conversationId: match.conversation!.id,
        senderId: session.user.id,
        content,
        readReceipts: {
          create: {
            userId: session.user.id,
          },
        },
      },
      include: {
        sender: {
          include: {
            profile: true,
          },
        },
        readReceipts: true,
      },
    });

    // Send realtime event via Pusher
    await pusher.trigger(`match-${params.matchId}`, 'new-message', {
      message,
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json(
      { error: 'Error al enviar mensaje' },
      { status: 500 }
    );
  }
}

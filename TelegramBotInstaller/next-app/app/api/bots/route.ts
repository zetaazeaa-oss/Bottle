import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

// Helper function to mask sensitive bot token
function maskToken(token: string): string {
  if (token.length < 8) return '***';
  return token.substring(0, 8) + '...' + token.substring(token.length - 4);
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const bots = await prisma.bot.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { activities: true },
        },
      },
    });

    // Mask bot tokens before sending to client
    const sanitizedBots = bots.map(bot => ({
      ...bot,
      botToken: maskToken(bot.botToken),
    }));

    return NextResponse.json({ bots: sanitizedBots });
  } catch (error) {
    console.error('Get bots error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { botId, botToken, ownerId, plan, installLimit } = body;

    if (!botId || !botToken || !ownerId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const bot = await prisma.bot.create({
      data: {
        botId,
        botToken,
        ownerId,
        plan: plan || 'free',
        installLimit: installLimit || 10,
      },
    });

    // Mask bot token before sending to client
    const sanitizedBot = {
      ...bot,
      botToken: maskToken(bot.botToken),
    };

    return NextResponse.json({ bot: sanitizedBot });
  } catch (error: any) {
    console.error('Create bot error:', error);
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Bot ID already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bot_id, user_id, command, detail } = body;

    if (!bot_id || !user_id || !command) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if bot exists
    const bot = await prisma.bot.findUnique({
      where: { botId: bot_id },
    });

    if (!bot) {
      return NextResponse.json(
        { error: 'Bot not found' },
        { status: 404 }
      );
    }

    // Log activity
    await prisma.botActivity.create({
      data: {
        botId: bot_id,
        userId: user_id,
        command,
        detail: detail || '',
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Activity logging error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

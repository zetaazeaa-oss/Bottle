import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bot_token, bot_id, owner_id } = body;

    if (!bot_token || !bot_id || !owner_id) {
      return NextResponse.json(
        { status: 'invalid', error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if bot exists and is active
    const bot = await prisma.bot.findUnique({
      where: { botId: bot_id },
    });

    if (!bot) {
      return NextResponse.json(
        { status: 'invalid', error: 'Bot not registered' },
        { status: 404 }
      );
    }

    // Verify bot token and owner ID
    if (bot.botToken !== bot_token || bot.ownerId !== owner_id) {
      return NextResponse.json(
        { status: 'invalid', error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check if bot is suspended
    if (bot.status === 'suspended') {
      return NextResponse.json(
        { status: 'invalid', error: 'Bot is suspended' },
        { status: 403 }
      );
    }

    // Return valid response
    return NextResponse.json({
      status: 'valid',
      plan: bot.plan,
      install_limit: bot.installLimit,
      quota_used: bot.quotaUsed,
    });
  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { status: 'invalid', error: 'Internal server error' },
      { status: 500 }
    );
  }
}

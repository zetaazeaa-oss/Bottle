import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import DashboardClient from '@/components/DashboardClient';

// Helper function to mask sensitive bot token
function maskToken(token: string): string {
  if (token.length < 8) return '***';
  return token.substring(0, 8) + '...' + token.substring(token.length - 4);
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const bots = await prisma.bot.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { activities: true },
      },
    },
  });

  const stats = {
    totalBots: bots.length,
    activeBots: bots.filter(b => b.status === 'active').length,
    suspendedBots: bots.filter(b => b.status === 'suspended').length,
    totalActivities: bots.reduce((sum, bot) => sum + bot._count.activities, 0),
  };

  // Map bots and mask the botToken before sending to client
  const sanitizedBots = bots.map(bot => ({
    id: bot.id,
    botId: bot.botId,
    botToken: maskToken(bot.botToken), // Mask the token server-side
    ownerId: bot.ownerId,
    status: bot.status,
    plan: bot.plan,
    installLimit: bot.installLimit,
    quotaUsed: bot.quotaUsed,
    createdAt: bot.createdAt,
    activityCount: bot._count.activities,
  }));

  return (
    <DashboardClient
      user={user}
      bots={sanitizedBots}
      stats={stats}
    />
  );
}

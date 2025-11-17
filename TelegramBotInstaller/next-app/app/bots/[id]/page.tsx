import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export default async function BotDetailsPage({
  params,
}: {
  params: { id: string }
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const bot = await prisma.bot.findUnique({
    where: { id: params.id },
    include: {
      activities: {
        orderBy: { createdAt: 'desc' },
        take: 50,
      },
    },
  });

  if (!bot) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Bot Not Found</h1>
          <Link href="/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-primary-600 hover:text-primary-800">
            ← Back to Dashboard
          </Link>
        </div>

        <div className="card mb-6">
          <h1 className="text-2xl font-bold mb-4">Bot Details</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="text-sm text-gray-600">Bot ID</div>
              <div className="font-mono text-lg">{bot.botId}</div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600">Owner ID</div>
              <div className="font-mono text-lg">{bot.ownerId}</div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600">Plan</div>
              <div>
                <span className={`px-3 py-1 text-sm font-medium rounded ${
                  bot.plan === 'premium' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {bot.plan}
                </span>
              </div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600">Status</div>
              <div>
                <span className={`px-3 py-1 text-sm font-medium rounded ${
                  bot.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {bot.status}
                </span>
              </div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600">Quota Used / Limit</div>
              <div className="text-lg">{bot.quotaUsed} / {bot.installLimit}</div>
            </div>
            
            <div>
              <div className="text-sm text-gray-600">Created</div>
              <div className="text-lg">{new Date(bot.createdAt).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Activity Log</h2>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    User ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Command
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Detail
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bot.activities.map((activity) => (
                  <tr key={activity.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(activity.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {activity.userId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {activity.command}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {activity.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {bot.activities.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No activities recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

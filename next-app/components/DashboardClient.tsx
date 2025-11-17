'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Bot {
  id: string;
  botId: string;
  botToken: string;
  ownerId: string;
  status: string;
  plan: string;
  installLimit: number;
  quotaUsed: number;
  createdAt: Date;
  activityCount: number;
}

interface Stats {
  totalBots: number;
  activeBots: number;
  suspendedBots: number;
  totalActivities: number;
}

interface User {
  userId: string;
  email: string;
}

export default function DashboardClient({
  user,
  bots,
  stats,
}: {
  user: User;
  bots: Bot[];
  stats: Stats;
}) {
  const router = useRouter();
  const [showAddBot, setShowAddBot] = useState(false);
  const [formData, setFormData] = useState({
    botId: '',
    botToken: '',
    ownerId: '',
    plan: 'free',
    installLimit: 10,
  });

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const handleAddBot = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/bots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowAddBot(false);
        setFormData({
          botId: '',
          botToken: '',
          ownerId: '',
          plan: 'free',
          installLimit: 10,
        });
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to add bot');
      }
    } catch (error) {
      alert('An error occurred');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Bot Management Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Logged in as: {user.email}
              </p>
            </div>
            <button onClick={handleLogout} className="btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="text-sm text-gray-600 mb-1">Total Bots</div>
            <div className="text-3xl font-bold text-primary-600">
              {stats.totalBots}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-600 mb-1">Active Bots</div>
            <div className="text-3xl font-bold text-green-600">
              {stats.activeBots}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-600 mb-1">Suspended</div>
            <div className="text-3xl font-bold text-red-600">
              {stats.suspendedBots}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-600 mb-1">Total Activities</div>
            <div className="text-3xl font-bold text-blue-600">
              {stats.totalActivities}
            </div>
          </div>
        </div>

        {/* Bots List */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Registered Bots</h2>
            <button
              onClick={() => setShowAddBot(!showAddBot)}
              className="btn-primary"
            >
              {showAddBot ? 'Cancel' : '+ Add Bot'}
            </button>
          </div>

          {showAddBot && (
            <form onSubmit={handleAddBot} className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bot ID
                  </label>
                  <input
                    type="text"
                    value={formData.botId}
                    onChange={(e) => setFormData({ ...formData, botId: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bot Token
                  </label>
                  <input
                    type="text"
                    value={formData.botToken}
                    onChange={(e) => setFormData({ ...formData, botToken: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Owner ID
                  </label>
                  <input
                    type="text"
                    value={formData.ownerId}
                    onChange={(e) => setFormData({ ...formData, ownerId: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Plan
                  </label>
                  <select
                    value={formData.plan}
                    onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                    className="input"
                  >
                    <option value="free">Free</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Install Limit
                  </label>
                  <input
                    type="number"
                    value={formData.installLimit}
                    onChange={(e) => setFormData({ ...formData, installLimit: parseInt(e.target.value) })}
                    className="input"
                    required
                  />
                </div>
              </div>
              <div className="mt-4">
                <button type="submit" className="btn-primary">
                  Add Bot
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Bot ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Token
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Owner ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Plan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Quota
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Activities
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bots.map((bot) => (
                  <tr key={bot.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {bot.botId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                      {bot.botToken}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {bot.ownerId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        bot.plan === 'premium' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {bot.plan}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        bot.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {bot.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {bot.quotaUsed} / {bot.installLimit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {bot.activityCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link
                        href={`/bots/${bot.id}`}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {bots.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No bots registered yet. Add your first bot to get started.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

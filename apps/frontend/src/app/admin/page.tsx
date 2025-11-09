'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function AdminDashboard() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<any>(null);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [editingPrompt, setEditingPrompt] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
    fetchSystemPrompt();
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await api.get('/admin/metrics');
      setMetrics(response.data);
    } catch (error) {
      console.error('Failed to fetch metrics', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemPrompt = async () => {
    try {
      const response = await api.get('/admin/system-prompt');
      setSystemPrompt(response.data.prompt);
    } catch (error) {
      console.error('Failed to fetch system prompt', error);
    }
  };

  const handleUpdatePrompt = async () => {
    try {
      await api.put('/admin/system-prompt', { prompt: systemPrompt });
      alert('System prompt updated successfully');
      setEditingPrompt(false);
    } catch (error) {
      console.error('Failed to update system prompt', error);
      alert('Failed to update system prompt');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">⚙️ Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="text-gray-600 hover:text-gray-900"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Metrics Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-600 mb-1">Total Users</p>
            <p className="text-3xl font-bold text-gray-900">{metrics?.totalUsers || 0}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-600 mb-1">Total Startups</p>
            <p className="text-3xl font-bold text-gray-900">{metrics?.totalStartups || 0}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-600 mb-1">Total Investors</p>
            <p className="text-3xl font-bold text-gray-900">{metrics?.totalInvestors || 0}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-600 mb-1">Total Conversations</p>
            <p className="text-3xl font-bold text-gray-900">{metrics?.totalConversations || 0}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-600 mb-1">Conversations Today</p>
            <p className="text-3xl font-bold text-gray-900">{metrics?.conversationsToday || 0}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-600 mb-1">Avg Evaluation Score</p>
            <p className="text-3xl font-bold text-gray-900">
              {metrics?.avgEvaluationScore ? metrics.avgEvaluationScore.toFixed(1) : 0}%
            </p>
          </div>
        </div>

        {/* System Prompt Editor */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">System Prompt</h2>
            {!editingPrompt ? (
              <button
                onClick={() => setEditingPrompt(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Edit Prompt
              </button>
            ) : (
              <div className="space-x-2">
                <button
                  onClick={handleUpdatePrompt}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditingPrompt(false);
                    fetchSystemPrompt();
                  }}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {editingPrompt ? (
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full h-96 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            />
          ) : (
            <pre className="bg-gray-50 p-4 rounded-lg overflow-auto max-h-96 text-sm">
              {systemPrompt}
            </pre>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => router.push('/admin/users')}
                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                👥 Manage Users
              </button>
              <button
                onClick={() => router.push('/admin/conversations')}
                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                💬 View Conversations
              </button>
              <button
                onClick={() => router.push('/admin/audit-logs')}
                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                📋 Audit Logs
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversations by Day</h3>
            {metrics?.conversationsByDay && metrics.conversationsByDay.length > 0 ? (
              <div className="space-y-2">
                {metrics.conversationsByDay.map((day: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      {new Date(day.date).toLocaleDateString()}
                    </span>
                    <span className="text-sm font-semibold text-gray-900">{day.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

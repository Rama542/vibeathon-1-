'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import StartupCard from '@/components/StartupCard';
import { Startup, StartupStage } from '@/types';

export default function InvestorDashboard() {
  const router = useRouter();
  const [startups, setStartups] = useState<Startup[]>([]);
  const [topPicks, setTopPicks] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTopPicks, setShowTopPicks] = useState(false);
  const [filters, setFilters] = useState({
    industry: '',
    stage: '',
    geography: '',
  });

  useEffect(() => {
    fetchStartups();
  }, [filters]);

  const fetchStartups = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.industry) params.append('industry', filters.industry);
      if (filters.stage) params.append('stage', filters.stage);
      if (filters.geography) params.append('geography', filters.geography);

      const response = await api.get(`/startups?${params.toString()}`);
      setStartups(response.data.data);
    } catch (error) {
      console.error('Failed to fetch startups', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopPicks = async () => {
    try {
      const response = await api.get('/startups/top-picks');
      setTopPicks(response.data);
      setShowTopPicks(true);
    } catch (error) {
      console.error('Failed to fetch top picks', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const displayedStartups = showTopPicks ? topPicks : startups;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">💼 Investor Dashboard</h1>
          <button
            onClick={handleLogout}
            className="text-gray-600 hover:text-gray-900"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
            <button
              onClick={fetchTopPicks}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              🌟 Show Top Picks
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Industry
              </label>
              <input
                type="text"
                value={filters.industry}
                onChange={(e) => setFilters({ ...filters, industry: e.target.value })}
                placeholder="e.g., Healthcare"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stage
              </label>
              <select
                value={filters.stage}
                onChange={(e) => setFilters({ ...filters, stage: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Stages</option>
                <option value={StartupStage.IDEA}>Idea</option>
                <option value={StartupStage.MVP}>MVP</option>
                <option value={StartupStage.REVENUE}>Revenue</option>
                <option value={StartupStage.GROWTH}>Growth</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Geography
              </label>
              <input
                type="text"
                value={filters.geography}
                onChange={(e) => setFilters({ ...filters, geography: e.target.value })}
                placeholder="e.g., San Francisco"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {showTopPicks && (
            <button
              onClick={() => setShowTopPicks(false)}
              className="mt-4 text-blue-600 hover:underline text-sm"
            >
              ← Back to all startups
            </button>
          )}
        </div>

        {/* Startups Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading startups...</p>
          </div>
        ) : displayedStartups.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No startups found</p>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {showTopPicks ? '🌟 Top Picks' : 'All Startups'} ({displayedStartups.length})
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedStartups.map((startup) => (
                <StartupCard
                  key={startup.id}
                  startup={startup}
                  onClick={() => router.push(`/investor/startups/${startup.id}`)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

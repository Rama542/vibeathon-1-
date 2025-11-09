'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import InvestorCard from '@/components/InvestorCard';
import { Investor } from '@/types';

export default function FounderDashboard() {
  const router = useRouter();
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvestors();
  }, []);

  const fetchInvestors = async () => {
    try {
      const response = await api.get('/investors');
      setInvestors(response.data.data);
    } catch (error) {
      console.error('Failed to fetch investors', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">🚀 Founder Dashboard</h1>
          <button
            onClick={handleLogout}
            className="text-gray-600 hover:text-gray-900"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-2">
            💡 Find Your Perfect Investor Match
          </h2>
          <p className="text-blue-700 mb-4">
            Start a conversation with our AI assistant to get personalized investor recommendations
          </p>
          <button
            onClick={() => router.push('/founder/chat')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start AI Interview
          </button>
        </div>

        {/* Investors Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading investors...</p>
          </div>
        ) : investors.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No investors found</p>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              All Investors ({investors.length})
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {investors.map((investor) => (
                <InvestorCard
                  key={investor.id}
                  investor={investor}
                  onClick={() => router.push(`/founder/investors/${investor.id}`)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">
            IdeaMeet
          </h1>
          <p className="text-2xl text-gray-600 mb-8">
            AI-Powered Funding Assistant
          </p>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Connect founders with investors through intelligent matching and conversational AI
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Investor Mode */}
          <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-shadow">
            <div className="text-5xl mb-4">💼</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Investor Mode
            </h2>
            <p className="text-gray-600 mb-6">
              Discover promising startups, get AI-powered recommendations, and access deep insights
            </p>
            <ul className="space-y-3 mb-8 text-gray-700">
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Browse & filter startups by stage, industry, and geography</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Get top picks based on traction scores</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>View detailed evaluation scores and risk factors</span>
              </li>
            </ul>
            <button
              onClick={() => router.push('/login?mode=investor')}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Get Started as Investor
            </button>
          </div>

          {/* Founder Mode */}
          <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-shadow">
            <div className="text-5xl mb-4">🚀</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Founder Mode
            </h2>
            <p className="text-gray-600 mb-6">
              Find the right investors, get matched based on your startup profile, and receive outreach guidance
            </p>
            <ul className="space-y-3 mb-8 text-gray-700">
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Conversational onboarding with AI assistant</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Get matched with relevant investors</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Receive personalized outreach strategies</span>
              </li>
            </ul>
            <button
              onClick={() => router.push('/login?mode=founder')}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Get Started as Founder
            </button>
          </div>
        </div>

        <div className="text-center mt-16">
          <p className="text-gray-600">
            Already have an account?{' '}
            <a href="/login" className="text-blue-600 hover:underline font-semibold">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}

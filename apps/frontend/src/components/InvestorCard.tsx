import { Investor } from '@/types';

interface InvestorCardProps {
  investor: Investor;
  fitScore?: number;
  onClick?: () => void;
}

export default function InvestorCard({ investor, fitScore, onClick }: InvestorCardProps) {
  const industries = Array.isArray(investor.industries) ? investor.industries : [];
  const stages = Array.isArray(investor.stagePreferences) ? investor.stagePreferences : [];
  const portfolio = Array.isArray(investor.portfolio) ? investor.portfolio : [];
  const avoiding = Array.isArray(investor.avoidingFactors) ? investor.avoidingFactors : [];

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow cursor-pointer border border-gray-200"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-600">🧑‍💼 Investor: <span className="font-semibold text-gray-900">{investor.user.name}</span></p>
            <p className="text-sm text-gray-600">🏢 Firm: <span className="font-semibold text-gray-900">{investor.firm}</span></p>
          </div>
          {fitScore !== undefined && (
            <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
              {fitScore.toFixed(0)}%
            </div>
          )}
        </div>

        <div className="border-t pt-3 space-y-2">
          <p className="text-sm text-gray-600">💸 Investment Range: <span className="font-semibold text-gray-900">${(investor.minCheck / 1000).toFixed(0)}K – ${(investor.maxCheck / 1000000).toFixed(1)}M</span></p>
          <p className="text-sm text-gray-600">🎯 Focus: <span className="text-gray-900">{industries.join(', ')}</span></p>
          <p className="text-sm text-gray-600">📊 Stage Preference: <span className="text-gray-900">{stages.join(', ')}</span></p>
        </div>

        {portfolio.length > 0 && (
          <div className="border-t pt-3">
            <p className="text-sm text-gray-600">✅ Portfolio Highlights: <span className="text-gray-900">{portfolio.slice(0, 3).join(', ')}</span></p>
          </div>
        )}

        {avoiding.length > 0 && (
          <div className="border-t pt-3">
            <p className="text-sm text-gray-600 font-semibold mb-1">📉 Avoiding Factors / Negative Fit:</p>
            <ul className="space-y-1">
              {avoiding.slice(0, 2).map((factor, idx) => (
                <li key={idx} className="text-xs text-red-600 ml-4">• {factor}</li>
              ))}
            </ul>
          </div>
        )}

        {fitScore !== undefined && (
          <div className="border-t pt-3">
            <p className="text-sm text-gray-600">⚖ Evaluation Fit Score: <span className="font-semibold text-gray-900">{fitScore.toFixed(1)}%</span></p>
          </div>
        )}
      </div>
    </div>
  );
}

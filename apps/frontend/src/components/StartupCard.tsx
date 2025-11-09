import { Startup } from '@/types';

interface StartupCardProps {
  startup: Startup;
  onClick?: () => void;
}

export default function StartupCard({ startup, onClick }: StartupCardProps) {
  const evaluation = startup.evaluations?.[0];
  const riskFactors = startup.riskFactors || {};
  const riskPoints = Object.values(riskFactors).map((r: any) => r.description);

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow cursor-pointer border border-gray-200"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-600">👤 Founder: <span className="font-semibold text-gray-900">{startup.founder.name}</span></p>
            <p className="text-sm text-gray-600">🏢 Startup: <span className="font-semibold text-gray-900">{startup.companyName}</span></p>
          </div>
          {evaluation && (
            <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
              {evaluation.totalScore.toFixed(0)}%
            </div>
          )}
        </div>

        <div className="border-t pt-3 space-y-2">
          <p className="text-sm text-gray-600">📊 Stage: <span className="font-semibold text-gray-900">{startup.stage}</span></p>
          <p className="text-sm text-gray-600">💰 Asking: <span className="font-semibold text-gray-900">${(startup.askingAmount / 1000).toFixed(0)}K for {startup.askingEquity}%</span></p>
          <p className="text-sm text-gray-600">📈 Traction: <span className="text-gray-900">{startup.tractionText}</span></p>
        </div>

        {riskPoints.length > 0 && (
          <div className="border-t pt-3">
            <p className="text-sm text-gray-600 font-semibold mb-1">📉 Negative Signals:</p>
            <ul className="space-y-1">
              {riskPoints.slice(0, 2).map((point, idx) => (
                <li key={idx} className="text-xs text-red-600 ml-4">• {point}</li>
              ))}
            </ul>
          </div>
        )}

        {evaluation && (
          <div className="border-t pt-3">
            <p className="text-sm text-gray-600">⚖ Evaluation Score: <span className="font-semibold text-gray-900">{evaluation.totalScore.toFixed(1)}%</span></p>
            <p className="text-sm text-gray-600 mt-1">🔎 Why recommended: <span className="text-gray-900">Strong traction in {startup.industry}</span></p>
          </div>
        )}
      </div>
    </div>
  );
}

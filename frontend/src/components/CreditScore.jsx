import React from 'react';
import { TrendingUp, AlertCircle, CheckCircle, Info } from 'lucide-react';

const CreditScore = ({ creditScore }) => {
  if (!creditScore) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-12 text-center">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">No Credit Score Available</h3>
        <p className="text-gray-600">Connect your credit report to see your score</p>
      </div>
    );
  }

  const score = creditScore.score;
  const factors = creditScore.factors || {};

  const getScoreColor = (score) => {
    if (score >= 750) return 'text-green-600';
    if (score >= 700) return 'text-blue-600';
    if (score >= 650) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreGrade = (score) => {
    if (score >= 750) return { label: 'Excellent', color: 'bg-green-500' };
    if (score >= 700) return { label: 'Good', color: 'bg-blue-500' };
    if (score >= 650) return { label: 'Fair', color: 'bg-yellow-500' };
    return { label: 'Poor', color: 'bg-red-500' };
  };

  const scoreGrade = getScoreGrade(score);
  const scorePercentage = ((score - 300) / (850 - 300)) * 100;

  const factorData = [
    { label: 'Payment History', value: factors.payment_history || 0, icon: CheckCircle, color: 'text-green-600' },
    { label: 'Credit Utilization', value: factors.utilization || 0, icon: Info, color: 'text-blue-600' },
    { label: 'Credit Inquiries', value: factors.inquiries || 0, icon: AlertCircle, color: 'text-yellow-600' },
    { label: 'Age of Credit', value: factors.age_of_credit || 0, icon: TrendingUp, color: 'text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Credit Score Card */}
      <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl shadow-lg p-8 text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-primary-100 mb-1">Your Credit Score</p>
            <p className="text-sm text-primary-200">
              As of {new Date(creditScore.report_date).toLocaleDateString()}
            </p>
          </div>
          <div className={`px-4 py-2 ${scoreGrade.color} bg-opacity-20 backdrop-blur-sm rounded-lg border border-white border-opacity-30`}>
            <span className="text-white font-semibold">{scoreGrade.label}</span>
          </div>
        </div>

        <div className="flex items-end gap-8">
          <div>
            <p className={`text-6xl font-bold ${getScoreColor(score)} text-white`}>{score}</p>
            <p className="text-primary-100 mt-2">out of 850</p>
          </div>

          <div className="flex-1">
            <div className="h-4 bg-white bg-opacity-20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-1000"
                style={{ width: `${scorePercentage}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-primary-100 mt-2">
              <span>300</span>
              <span>850</span>
            </div>
          </div>
        </div>
      </div>

      {/* Score Factors */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Credit Score Factors</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {factorData.map((factor, index) => {
            const Icon = factor.icon;
            return (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <Icon className={`w-5 h-5 ${factor.color}`} />
                  <span className="font-medium text-gray-900">{factor.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${factor.color.replace('text', 'bg')} rounded-full`}
                      style={{ width: `${factor.value}%` }}
                    ></div>
                  </div>
                  <span className={`font-semibold ${factor.color}`}>
                    {typeof factor.value === 'number' ? `${factor.value}${factor.label.includes('Utilization') ? '%' : factor.label.includes('Age') ? 'y' : ''}` : factor.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">How to Improve Your Score</h2>
        <div className="space-y-3">
          <div className="flex gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Pay Bills On Time</h3>
              <p className="text-sm text-gray-600">
                Payment history is the most important factor. Set up automatic payments to never miss a due date.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <Info className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Lower Credit Utilization</h3>
              <p className="text-sm text-gray-600">
                Keep your credit card balances below 30% of your limit. Your current utilization is {factors.utilization}%.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
            <TrendingUp className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Maintain Long Credit History</h3>
              <p className="text-sm text-gray-600">
                Keep old accounts open to maintain a longer credit history. Your average age is {factors.age_of_credit} years.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Limit New Credit Inquiries</h3>
              <p className="text-sm text-gray-600">
                Only apply for new credit when necessary. You currently have {factors.inquiries} recent inquiries.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditScore;

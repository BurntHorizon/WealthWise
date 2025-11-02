import React from 'react';
import { Lightbulb, TrendingUp, CreditCard, PiggyBank, DollarSign, Sparkles } from 'lucide-react';

const Insights = ({ insights }) => {
  const getInsightIcon = (type) => {
    switch (type) {
      case 'savings':
        return PiggyBank;
      case 'credit':
        return CreditCard;
      case 'investment':
        return TrendingUp;
      case 'spending':
        return DollarSign;
      default:
        return Lightbulb;
    }
  };

  const getInsightColor = (priority) => {
    switch (priority) {
      case 'high':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: 'bg-red-500',
          text: 'text-red-700',
        };
      case 'medium':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          icon: 'bg-yellow-500',
          text: 'text-yellow-700',
        };
      case 'low':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          icon: 'bg-blue-500',
          text: 'text-blue-700',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          icon: 'bg-gray-500',
          text: 'text-gray-700',
        };
    }
  };

  const priorityInsights = insights.filter(i => i.priority === 'high');
  const otherInsights = insights.filter(i => i.priority !== 'high');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="w-8 h-8" />
          <h1 className="text-2xl font-bold">AI-Powered Financial Insights</h1>
        </div>
        <p className="text-primary-100">
          Personalized recommendations based on your financial profile and goals
        </p>
      </div>

      {/* Priority Insights */}
      {priorityInsights.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            High Priority Actions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {priorityInsights.map((insight) => {
              const Icon = getInsightIcon(insight.type);
              const colors = getInsightColor(insight.priority);

              return (
                <div
                  key={insight.id}
                  className={`${colors.bg} border ${colors.border} rounded-xl p-6 hover:shadow-md transition`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`${colors.icon} rounded-lg p-3 flex-shrink-0`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{insight.title}</h3>
                        <span className={`text-xs font-semibold ${colors.text} uppercase px-2 py-1 rounded`}>
                          {insight.priority}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-3">{insight.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="capitalize">{insight.type}</span>
                        <span>•</span>
                        <span>{new Date(insight.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Other Insights */}
      {otherInsights.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">All Insights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {otherInsights.map((insight) => {
              const Icon = getInsightIcon(insight.type);
              const colors = getInsightColor(insight.priority);

              return (
                <div
                  key={insight.id}
                  className={`bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition hover:border-primary-300`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`${colors.icon} rounded-lg p-2 flex-shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-bold text-gray-900">{insight.title}</h3>
                        <span className={`text-xs font-medium ${colors.text} uppercase`}>
                          {insight.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{insight.description}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="capitalize">{insight.type}</span>
                    <span>•</span>
                    <span>{new Date(insight.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {insights.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Lightbulb className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Insights Yet</h3>
          <p className="text-gray-600 mb-6">
            Click the "Generate Insights" button to get AI-powered recommendations
          </p>
          <div className="inline-flex items-center gap-2 text-sm text-primary-600 bg-primary-50 px-4 py-2 rounded-lg">
            <Sparkles className="w-4 h-4" />
            <span>AI insights are generated based on your financial data</span>
          </div>
        </div>
      )}

      {/* Info Card */}
      {insights.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <Sparkles className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-gray-900 mb-2">About AI Insights</h3>
              <p className="text-sm text-gray-700">
                Our AI analyzes your financial data to provide personalized recommendations.
                Insights are generated using advanced machine learning models from Hugging Face,
                considering factors like your spending patterns, credit utilization, savings rate,
                and overall financial health. Refresh insights regularly to get updated recommendations
                as your financial situation evolves.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Insights;

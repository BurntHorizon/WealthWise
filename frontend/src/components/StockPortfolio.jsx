import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';

const StockPortfolio = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      setError('');
      const userId = localStorage.getItem('userId');

      const response = await fetch('http://localhost:8000/api/stocks', {
        headers: {
          'X-User-Id': userId
        }
      });

      if (!response.ok) throw new Error('Failed to fetch portfolio');

      const data = await response.json();
      setPortfolio(data);
    } catch (err) {
      setError('Failed to load portfolio data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    try {
      setAnalyzing(true);
      setError('');
      const userId = localStorage.getItem('userId');

      const response = await fetch('http://localhost:8000/api/stocks/analyze', {
        method: 'POST',
        headers: {
          'X-User-Id': userId,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to analyze portfolio');

      const data = await response.json();
      setInsights(data.insights || []);
    } catch (err) {
      setError('Failed to generate AI insights');
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-green-500 bg-green-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getSectorColor = (index) => {
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-orange-500',
      'bg-pink-500',
      'bg-indigo-500'
    ];
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-center text-gray-600">{error}</p>
        <button
          onClick={fetchPortfolio}
          className="mt-4 mx-auto block bg-primary-600 hover:bg-primary-700 text-white py-2 px-6 rounded-lg transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!portfolio || portfolio.stocks.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <PieChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">No Stocks in Portfolio</h3>
        <p className="text-gray-600">Your stock portfolio is empty.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with AI Analyze Button */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Stock Portfolio</h2>
            <p className="text-gray-600 mt-1">Track and analyze your investments</p>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white px-6 py-3 rounded-lg transition shadow-lg disabled:opacity-50"
          >
            {analyzing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                AI Analyze Portfolio
              </>
            )}
          </button>
        </div>
      </div>

      {/* Portfolio Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                ${portfolio.total_value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-blue-100 rounded-lg p-3">
              <DollarSign className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Cost</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                ${portfolio.total_cost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-purple-100 rounded-lg p-3">
              <PieChart className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className={`bg-white rounded-xl shadow-lg p-6 border-l-4 ${portfolio.total_gain >= 0 ? 'border-green-500' : 'border-red-500'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Gain/Loss</p>
              <p className={`text-3xl font-bold mt-1 ${portfolio.total_gain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {portfolio.total_gain >= 0 ? '+' : ''}${portfolio.total_gain.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className={`${portfolio.total_gain >= 0 ? 'bg-green-100' : 'bg-red-100'} rounded-lg p-3`}>
              {portfolio.total_gain >= 0 ? (
                <TrendingUp className={`w-8 h-8 ${portfolio.total_gain >= 0 ? 'text-green-600' : 'text-red-600'}`} />
              ) : (
                <TrendingDown className="w-8 h-8 text-red-600" />
              )}
            </div>
          </div>
        </div>

        <div className={`bg-white rounded-xl shadow-lg p-6 border-l-4 ${portfolio.gain_percentage >= 0 ? 'border-green-500' : 'border-red-500'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Return</p>
              <p className={`text-3xl font-bold mt-1 ${portfolio.gain_percentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {portfolio.gain_percentage >= 0 ? '+' : ''}{portfolio.gain_percentage.toFixed(2)}%
              </p>
            </div>
            <div className={`${portfolio.gain_percentage >= 0 ? 'bg-green-100' : 'bg-red-100'} rounded-lg p-3`}>
              {portfolio.gain_percentage >= 0 ? (
                <TrendingUp className="w-8 h-8 text-green-600" />
              ) : (
                <TrendingDown className="w-8 h-8 text-red-600" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights Section */}
      {insights.length > 0 && (
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl shadow-lg p-6 border border-primary-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-primary-600 rounded-lg p-2">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">AI Portfolio Insights</h3>
              <p className="text-sm text-gray-600">Powered by advanced AI analysis</p>
            </div>
          </div>
          <div className="space-y-3">
            {insights.map((insight, index) => (
              <div key={index} className={`p-4 rounded-lg border-l-4 ${getPriorityColor(insight.priority)}`}>
                <h4 className="font-bold text-gray-900 mb-1">{insight.title}</h4>
                <p className="text-sm text-gray-700">{insight.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sector Allocation */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Sector Allocation</h3>
        <div className="space-y-3">
          {Object.entries(portfolio.sector_allocation).map(([sector, percentage], index) => (
            <div key={sector}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">{sector}</span>
                <span className="text-sm font-bold text-gray-900">{percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`${getSectorColor(index)} h-3 rounded-full transition-all duration-500`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Your Holdings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Symbol</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Shares</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Avg Cost</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Current Price</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Market Value</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Gain/Loss</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Return %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {portfolio.stocks.map((stock) => (
                <tr key={stock.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <span className="font-bold text-primary-600">{stock.symbol}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{stock.name}</p>
                      <p className="text-xs text-gray-500">{stock.sector}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-900">{stock.shares}</td>
                  <td className="px-6 py-4 text-gray-900">${stock.avg_cost.toFixed(2)}</td>
                  <td className="px-6 py-4 text-gray-900">${stock.current_price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-900">
                      ${stock.market_value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`font-semibold ${stock.total_gain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {stock.total_gain >= 0 ? '+' : ''}${stock.total_gain.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      {stock.gain_percentage >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-600" />
                      )}
                      <span className={`font-semibold ${stock.gain_percentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {stock.gain_percentage >= 0 ? '+' : ''}{stock.gain_percentage.toFixed(2)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StockPortfolio;

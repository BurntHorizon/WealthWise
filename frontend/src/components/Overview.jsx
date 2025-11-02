import React from 'react';
import { DollarSign, TrendingUp, CreditCard, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const Overview = ({ data }) => {
  const { total_balance, net_worth, accounts, credit_score, recent_insights, recent_transactions } = data;

  const stats = [
    {
      label: 'Total Balance',
      value: `$${total_balance?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'bg-blue-500',
      change: '+12.5%',
      positive: true,
    },
    {
      label: 'Net Worth',
      value: `$${net_worth?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'bg-green-500',
      change: '+8.3%',
      positive: true,
    },
    {
      label: 'Credit Score',
      value: credit_score?.score || 'N/A',
      icon: CreditCard,
      color: 'bg-purple-500',
      change: '+15 pts',
      positive: true,
    },
    {
      label: 'Accounts',
      value: accounts?.length || 0,
      icon: PiggyBank,
      color: 'bg-orange-500',
      change: 'Connected',
      positive: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} rounded-lg p-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                {stat.change && (
                  <div className={`flex items-center gap-1 text-sm ${stat.positive ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.positive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    {stat.change}
                  </div>
                )}
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Insights */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">AI Insights</h2>
          <div className="space-y-3">
            {recent_insights?.slice(0, 3).map((insight) => (
              <div
                key={insight.id}
                className="p-4 bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg border border-primary-200"
              >
                <div className="flex items-start gap-3">
                  <div className="bg-primary-600 rounded-lg p-2 mt-1">
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{insight.title}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{insight.description}</p>
                  </div>
                </div>
              </div>
            ))}
            {!recent_insights?.length && (
              <p className="text-gray-500 text-center py-4">No insights yet. Click "Generate Insights" to get started!</p>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Transactions</h2>
          <div className="space-y-3">
            {recent_transactions?.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`rounded-full p-2 ${transaction.amount < 0 ? 'bg-red-100' : 'bg-green-100'}`}>
                    {transaction.amount < 0 ? (
                      <ArrowDownRight className="w-4 h-4 text-red-600" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-green-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{transaction.description}</p>
                    <p className="text-xs text-gray-500">{new Date(transaction.transaction_date).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`font-semibold ${transaction.amount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {transaction.amount < 0 ? '-' : '+'}${Math.abs(transaction.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))}
            {!recent_transactions?.length && (
              <p className="text-gray-500 text-center py-4">No transactions found</p>
            )}
          </div>
        </div>
      </div>

      {/* Account Summary */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Account Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {accounts?.map((account) => (
            <div key={account.id} className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-500 uppercase">{account.type.replace('_', ' ')}</span>
                <span className="text-xs text-gray-400">{account.account_number}</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{account.name}</h3>
              <p className="text-xl font-bold text-gray-900">
                ${parseFloat(account.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-gray-500 mt-1">{account.institution}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Overview;

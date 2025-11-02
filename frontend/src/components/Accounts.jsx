import React from 'react';
import { Wallet, CreditCard, PiggyBank, TrendingUp } from 'lucide-react';

const Accounts = ({ accounts }) => {
  const getAccountIcon = (type) => {
    switch (type) {
      case 'checking':
        return Wallet;
      case 'savings':
        return PiggyBank;
      case 'credit_card':
        return CreditCard;
      case 'investment':
        return TrendingUp;
      default:
        return Wallet;
    }
  };

  const getAccountColor = (type) => {
    switch (type) {
      case 'checking':
        return 'bg-blue-500';
      case 'savings':
        return 'bg-green-500';
      case 'credit_card':
        return 'bg-purple-500';
      case 'investment':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => {
    return acc.type === 'credit_card' ? sum : sum + parseFloat(acc.balance);
  }, 0);

  const totalDebt = accounts.reduce((sum, acc) => {
    return acc.type === 'credit_card' && parseFloat(acc.balance) < 0 ? sum + Math.abs(parseFloat(acc.balance)) : sum;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-blue-100 mb-2">Total Assets</p>
          <p className="text-3xl font-bold">${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-red-100 mb-2">Total Debt</p>
          <p className="text-3xl font-bold">${totalDebt.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-green-100 mb-2">Net Worth</p>
          <p className="text-3xl font-bold">${(totalBalance - totalDebt).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        </div>
      </div>

      {/* Account Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {accounts.map((account) => {
          const Icon = getAccountIcon(account.type);
          const colorClass = getAccountColor(account.type);
          const balance = parseFloat(account.balance);
          const isNegative = balance < 0;

          return (
            <div key={account.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`${colorClass} rounded-lg p-3`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{account.name}</h3>
                    <p className="text-sm text-gray-500">{account.institution}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-500 uppercase bg-gray-100 px-2 py-1 rounded">
                  {account.type.replace('_', ' ')}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-1">Account Number</p>
                <p className="font-mono text-gray-900">{account.account_number}</p>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Current Balance</p>
                <p className={`text-2xl font-bold ${isNegative ? 'text-red-600' : 'text-gray-900'}`}>
                  {isNegative ? '-' : ''}${Math.abs(balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>

              {account.type === 'credit_card' && balance < 0 && (
                <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-xs text-yellow-800">
                    <span className="font-semibold">Tip:</span> Pay down this balance to improve your credit score
                  </p>
                </div>
              )}

              {account.type === 'savings' && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-xs text-green-800">
                    <span className="font-semibold">Earning:</span> ~${(balance * 0.045).toLocaleString('en-US', { minimumFractionDigits: 2 })} annually at 4.5% APY
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!accounts.length && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Wallet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Accounts Found</h3>
          <p className="text-gray-600">Connect your bank accounts to get started</p>
        </div>
      )}
    </div>
  );
};

export default Accounts;

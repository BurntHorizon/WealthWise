import React, { useState, useEffect } from 'react';
import {
  Home,
  CreditCard,
  TrendingUp,
  Lightbulb,
  Sparkles,
  RefreshCw,
  AlertCircle,
  LogOut,
  BookOpen,
  PieChart,
  Settings
} from 'lucide-react';
import { getDashboard, generateInsights, logout } from '../services/api';
import Overview from './Overview';
import Accounts from './Accounts';
import CreditScore from './CreditScore';
import Insights from './Insights';
import FinancialEducation from './FinancialEducation';
import StockPortfolio from './StockPortfolio';
import RiskToleranceSettings from './RiskToleranceSettings';

const Dashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingInsights, setGeneratingInsights] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getDashboard();
      setDashboardData(data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInsights = async () => {
    try {
      setGeneratingInsights(true);
      await generateInsights();
      await fetchDashboard();
    } catch (err) {
      console.error('Failed to generate insights:', err);
    } finally {
      setGeneratingInsights(false);
    }
  };

  const handleLogout = () => {
    logout();
    if (onLogout) onLogout();
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'accounts', label: 'Accounts', icon: CreditCard },
    { id: 'portfolio', label: 'Stock Portfolio', icon: PieChart },
    { id: 'credit', label: 'Credit Score', icon: TrendingUp },
    { id: 'insights', label: 'AI Insights', icon: Lightbulb },
    { id: 'education', label: 'Financial Education', icon: BookOpen },
    { id: 'settings', label: 'Risk Settings', icon: Settings },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your financial data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 text-center mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 text-center mb-6">{error}</p>
          <button
            onClick={fetchDashboard}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center mr-3">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">WealthWise</h1>
                <p className="text-sm text-gray-500">Welcome back, {dashboardData?.user?.full_name || 'User'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleGenerateInsights}
                disabled={generatingInsights}
                className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${generatingInsights ? 'animate-spin' : ''}`} />
                {generatingInsights ? 'Generating...' : 'Generate Insights'}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-100 transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm transition ${
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="fade-in">
          {activeTab === 'overview' && <Overview data={dashboardData} />}
          {activeTab === 'accounts' && <Accounts accounts={dashboardData?.accounts || []} />}
          {activeTab === 'portfolio' && <StockPortfolio />}
          {activeTab === 'credit' && <CreditScore creditScore={dashboardData?.credit_score} />}
          {activeTab === 'insights' && <Insights insights={dashboardData?.recent_insights || []} />}
          {activeTab === 'education' && <FinancialEducation />}
          {activeTab === 'settings' && <RiskToleranceSettings />}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

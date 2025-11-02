import React, { useState } from 'react';
import { BookOpen, CreditCard, Video, Layers, Award, ArrowRight, PlayCircle, ExternalLink, Gamepad2, Camera, TrendingUp } from 'lucide-react';
import FinancialQuiz from './FinancialQuiz';
import Flashcards from './Flashcards';
import VideoLearning from './VideoLearning';
import MixAndMatch from './MixAndMatch';
import DocumentScanner from './DocumentScanner';

const FinancialEducation = () => {
  const [activeMode, setActiveMode] = useState('dashboard');

  const modes = [
    {
      id: 'quiz',
      title: 'Interactive Quiz',
      description: 'Test your knowledge with 25 questions',
      icon: BookOpen,
      color: 'bg-blue-500',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      id: 'flashcards',
      title: 'Study Flashcards',
      description: 'Learn key concepts with 30+ flashcards',
      icon: Layers,
      color: 'bg-purple-500',
      gradient: 'from-purple-500 to-purple-600'
    },
    {
      id: 'game',
      title: 'Mix & Match',
      description: 'Play games to reinforce learning',
      icon: Gamepad2,
      color: 'bg-pink-500',
      gradient: 'from-pink-500 to-pink-600'
    },
    {
      id: 'videos',
      title: 'Video Lessons',
      description: 'Watch curated educational videos',
      icon: Video,
      color: 'bg-green-500',
      gradient: 'from-green-500 to-green-600'
    },
    {
      id: 'scanner',
      title: 'Document Scanner',
      description: 'Upload docs for AI-powered analysis',
      icon: Camera,
      color: 'bg-indigo-500',
      gradient: 'from-indigo-500 to-purple-600'
    }
  ];

  const learningTopics = [
    {
      title: 'Budgeting & Saving',
      icon: CreditCard,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      topics: ['50/30/20 Rule', 'Emergency Fund', 'Saving Strategies', 'Expense Tracking']
    },
    {
      title: 'Credit & Debt',
      icon: CreditCard,
      color: 'text-red-600',
      bg: 'bg-red-50',
      topics: ['Credit Scores', 'Credit Utilization', 'Debt Payoff Methods', 'APR vs APY']
    },
    {
      title: 'Investing',
      icon: TrendingUp,
      color: 'text-green-600',
      bg: 'bg-green-50',
      topics: ['Compound Interest', 'Diversification', 'Dollar-Cost Averaging', 'Asset Allocation']
    },
    {
      title: 'Retirement Planning',
      icon: Award,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      topics: ['401(k) Plans', 'IRA Accounts', 'Retirement Goals', 'Social Security']
    }
  ];

  if (activeMode === 'quiz') {
    return (
      <div>
        <button
          onClick={() => setActiveMode('dashboard')}
          className="mb-4 text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
        >
          ← Back to Learning Center
        </button>
        <FinancialQuiz />
      </div>
    );
  }

  if (activeMode === 'flashcards') {
    return (
      <div>
        <button
          onClick={() => setActiveMode('dashboard')}
          className="mb-4 text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
        >
          ← Back to Learning Center
        </button>
        <Flashcards />
      </div>
    );
  }

  if (activeMode === 'game') {
    return (
      <div>
        <button
          onClick={() => setActiveMode('dashboard')}
          className="mb-4 text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
        >
          ← Back to Learning Center
        </button>
        <MixAndMatch />
      </div>
    );
  }

  if (activeMode === 'videos') {
    return (
      <div>
        <button
          onClick={() => setActiveMode('dashboard')}
          className="mb-4 text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
        >
          ← Back to Learning Center
        </button>
        <VideoLearning />
      </div>
    );
  }

  if (activeMode === 'scanner') {
    return (
      <div>
        <button
          onClick={() => setActiveMode('dashboard')}
          className="mb-4 text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2"
        >
          ← Back to Learning Center
        </button>
        <DocumentScanner />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl shadow-2xl p-8 text-white">
        <div className="flex items-center gap-4 mb-4">
          <div className="bg-white/20 rounded-xl p-3">
            <BookOpen className="w-12 h-12" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Financial Education Center</h1>
            <p className="text-primary-100 text-lg mt-2">Master your money with interactive learning</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">5</div>
            <div className="text-sm text-primary-100">Learning Modes</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">60+</div>
            <div className="text-sm text-primary-100">Topics & Resources</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">AI</div>
            <div className="text-sm text-primary-100">Powered Analysis</div>
          </div>
        </div>
      </div>

      {/* Learning Modes */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Choose Your Learning Style</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {modes.map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:-translate-y-1 text-left group"
              >
                <div className={`bg-gradient-to-r ${mode.gradient} rounded-lg p-4 inline-block mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{mode.title}</h3>
                <p className="text-gray-600 mb-4">{mode.description}</p>
                <div className="flex items-center text-primary-600 font-medium group-hover:gap-3 gap-2 transition-all">
                  Start Learning
                  <ArrowRight className="w-5 h-5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Topics Overview */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">What You'll Learn</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {learningTopics.map((topic, index) => {
            const Icon = topic.icon;
            return (
              <div key={index} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`${topic.bg} rounded-lg p-3`}>
                    <Icon className={`w-6 h-6 ${topic.color}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{topic.title}</h3>
                </div>
                <div className="space-y-2">
                  {topic.topics.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-gray-700">
                      <div className="w-1.5 h-1.5 bg-primary-600 rounded-full"></div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
        <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Award className="w-6 h-6 text-yellow-600" />
          Pro Learning Tips
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <div className="bg-yellow-500 rounded-full p-1 mt-1">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div>
              <p className="font-medium text-gray-900">Start with Flashcards</p>
              <p className="text-sm text-gray-700">Build foundational knowledge before taking quizzes</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="bg-yellow-500 rounded-full p-1 mt-1">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div>
              <p className="font-medium text-gray-900">Watch Videos</p>
              <p className="text-sm text-gray-700">Visual learning helps retain complex concepts</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="bg-yellow-500 rounded-full p-1 mt-1">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div>
              <p className="font-medium text-gray-900">Take the Quiz</p>
              <p className="text-sm text-gray-700">Test your knowledge and track your progress</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="bg-yellow-500 rounded-full p-1 mt-1">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div>
              <p className="font-medium text-gray-900">Practice Daily</p>
              <p className="text-sm text-gray-700">Consistent learning leads to better retention</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialEducation;

import React, { useState } from 'react';
import { PlayCircle, Clock, BookOpen, TrendingUp, Award, ExternalLink, Star } from 'lucide-react';

const VideoLearning = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const videos = [
    // Budgeting
    {
      id: 1,
      category: 'budgeting',
      title: 'The 50/30/20 Budget Rule Explained',
      description: 'Learn the simple budgeting method that helps millions manage their money effectively.',
      duration: '8:45',
      difficulty: 'Beginner',
      thumbnail: 'https://img.youtube.com/vi/HQzoZfc3GwQ/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=HQzoZfc3GwQ',
      topics: ['Budgeting', 'Money Management', 'Personal Finance']
    },
    {
      id: 2,
      category: 'budgeting',
      title: 'How to Build an Emergency Fund',
      description: 'Step-by-step guide to creating a financial safety net for unexpected expenses.',
      duration: '12:30',
      difficulty: 'Beginner',
      thumbnail: 'https://img.youtube.com/vi/H2exmq8hDOY/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=H2exmq8hDOY',
      topics: ['Savings', 'Emergency Fund', 'Financial Security']
    },

    // Credit & Debt
    {
      id: 3,
      category: 'credit',
      title: 'Credit Scores Explained',
      description: 'Understanding what affects your credit score and how to improve it.',
      duration: '15:20',
      difficulty: 'Beginner',
      thumbnail: 'https://img.youtube.com/vi/nMv1eeZfr0A/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=nMv1eeZfr0A',
      topics: ['Credit Score', 'Credit Reports', 'Financial Health']
    },
    {
      id: 4,
      category: 'credit',
      title: 'Debt Payoff Strategies: Snowball vs Avalanche',
      description: 'Compare the two most effective methods for paying off debt and choose the right one for you.',
      duration: '10:15',
      difficulty: 'Intermediate',
      thumbnail: 'https://img.youtube.com/vi/W67vVdg0J-E/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=W67vVdg0J-E',
      topics: ['Debt Management', 'Payoff Strategies', 'Financial Freedom']
    },

    // Investing
    {
      id: 5,
      category: 'investing',
      title: 'Investing for Beginners',
      description: 'Everything you need to know to start your investment journey with confidence.',
      duration: '18:45',
      difficulty: 'Beginner',
      thumbnail: 'https://img.youtube.com/vi/gFQNPmLKj1k/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=gFQNPmLKj1k',
      topics: ['Investing', 'Stocks', 'Bonds', 'Portfolio']
    },
    {
      id: 6,
      category: 'investing',
      title: 'The Power of Compound Interest',
      description: 'See how compound interest can turn small investments into massive wealth over time.',
      duration: '9:30',
      difficulty: 'Beginner',
      thumbnail: 'https://img.youtube.com/vi/eQUL1a-HoY0/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=eQUL1a-HoY0',
      topics: ['Compound Interest', 'Investing', 'Wealth Building']
    },
    {
      id: 7,
      category: 'investing',
      title: 'ETFs vs Mutual Funds',
      description: 'Understand the differences and which investment vehicle is right for your goals.',
      duration: '14:20',
      difficulty: 'Intermediate',
      thumbnail: 'https://img.youtube.com/vi/mAprKJxu0mM/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=mAprKJxu0mM',
      topics: ['ETFs', 'Mutual Funds', 'Index Funds']
    },
    {
      id: 8,
      category: 'investing',
      title: 'Diversification and Asset Allocation',
      description: 'Learn how to build a balanced portfolio that manages risk and maximizes returns.',
      duration: '16:40',
      difficulty: 'Intermediate',
      thumbnail: 'https://img.youtube.com/vi/gFQNPmLKj1k/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=gFQNPmLKj1k',
      topics: ['Diversification', 'Asset Allocation', 'Risk Management']
    },

    // Retirement
    {
      id: 9,
      category: 'retirement',
      title: '401(k) Plans Explained',
      description: 'Maximize your employer-sponsored retirement plan with expert strategies.',
      duration: '13:15',
      difficulty: 'Beginner',
      thumbnail: 'https://img.youtube.com/vi/8xNk9Khfp8A/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=8xNk9Khfp8A',
      topics: ['401(k)', 'Retirement', 'Employer Match']
    },
    {
      id: 10,
      category: 'retirement',
      title: 'Roth IRA vs Traditional IRA',
      description: 'Choosing the right retirement account for your tax situation and goals.',
      duration: '11:50',
      difficulty: 'Intermediate',
      thumbnail: 'https://img.youtube.com/vi/v11tEb94-Ac/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=v11tEb94-Ac',
      topics: ['Roth IRA', 'Traditional IRA', 'Tax Strategy']
    },
    {
      id: 11,
      category: 'retirement',
      title: 'How Much Do I Need to Retire?',
      description: 'Calculate your retirement number and create a plan to reach your goals.',
      duration: '17:25',
      difficulty: 'Advanced',
      thumbnail: 'https://img.youtube.com/vi/LyxyvFPz10M/maxresdefault.jpg',
      url: 'https://www.youtube.com/watch?v=LyxyvFPz10M',
      topics: ['Retirement Planning', 'Financial Independence', 'The 4% Rule']
    }
  ];

  const categories = [
    { id: 'all', label: 'All Videos', icon: PlayCircle },
    { id: 'budgeting', label: 'Budgeting', icon: BookOpen },
    { id: 'credit', label: 'Credit & Debt', icon: TrendingUp },
    { id: 'investing', label: 'Investing', icon: TrendingUp },
    { id: 'retirement', label: 'Retirement', icon: Award }
  ];

  const filteredVideos = selectedCategory === 'all'
    ? videos
    : videos.filter(video => video.category === selectedCategory);

  const getDifficultyColor = (difficulty) => {
    const colors = {
      'Beginner': 'bg-green-100 text-green-700',
      'Intermediate': 'bg-yellow-100 text-yellow-700',
      'Advanced': 'bg-red-100 text-red-700'
    };
    return colors[difficulty] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl shadow-2xl p-8 text-white">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 rounded-xl p-3">
            <PlayCircle className="w-12 h-12" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Video Learning Library</h1>
            <p className="text-purple-100 text-lg mt-2">Curated financial education videos from top creators</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">{videos.length}</div>
            <div className="text-sm text-purple-100">Expert Videos</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">4</div>
            <div className="text-sm text-purple-100">Categories</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">Free</div>
            <div className="text-sm text-purple-100">All Content</div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Browse by Category</h3>
        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                  selectedCategory === cat.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVideos.map((video) => (
          <a
            key={video.id}
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1 group"
          >
            {/* Thumbnail */}
            <div className="relative overflow-hidden bg-gray-200 h-48">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%236B7280" width="400" height="300"/%3E%3Ctext fill="white" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle" font-size="24"%3EVideo%3C/text%3E%3C/svg%3E';
                }}
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <PlayCircle className="w-16 h-16 text-white" />
              </div>
              <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {video.duration}
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs px-2 py-1 rounded-full font-semibold ${getDifficultyColor(video.difficulty)}`}>
                  {video.difficulty}
                </span>
                <div className="flex items-center text-yellow-500">
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                </div>
              </div>

              <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-purple-600 transition">
                {video.title}
              </h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {video.description}
              </p>

              <div className="flex flex-wrap gap-1 mb-3">
                {video.topics.slice(0, 3).map((topic, idx) => (
                  <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {topic}
                  </span>
                ))}
              </div>

              <div className="flex items-center text-purple-600 font-medium text-sm group-hover:gap-2 gap-1 transition-all">
                <span>Watch on YouTube</span>
                <ExternalLink className="w-4 h-4" />
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Learning Path */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-600" />
          Recommended Learning Path
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">1</div>
            <div>
              <p className="font-medium text-gray-900">Start with Budgeting</p>
              <p className="text-sm text-gray-600">Master the fundamentals of money management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">2</div>
            <div>
              <p className="font-medium text-gray-900">Build Your Credit</p>
              <p className="text-sm text-gray-600">Learn how credit works and how to optimize it</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">3</div>
            <div>
              <p className="font-medium text-gray-900">Begin Investing</p>
              <p className="text-sm text-gray-600">Start growing your wealth with smart investments</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">4</div>
            <div>
              <p className="font-medium text-gray-900">Plan for Retirement</p>
              <p className="text-sm text-gray-600">Secure your financial future with retirement planning</p>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600 text-center">
        <p>These videos are curated educational content from various creators. WealthWise is not affiliated with the content creators.</p>
        <p className="mt-1">Always do your own research and consider consulting a financial advisor for personalized advice.</p>
      </div>
    </div>
  );
};

export default VideoLearning;

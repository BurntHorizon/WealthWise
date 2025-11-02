import React, { useState } from 'react';
import { RotateCcw, ChevronLeft, ChevronRight, Shuffle, CheckCircle, BookOpen } from 'lucide-react';

const Flashcards = () => {
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState(new Set());
  const [selectedCategory, setSelectedCategory] = useState('all');

  const flashcards = [
    // Budgeting & Saving
    { category: 'budgeting', front: 'What is the 50/30/20 budget rule?', back: '50% for needs (housing, food, utilities), 30% for wants (entertainment, dining out), and 20% for savings and debt repayment.' },
    { category: 'budgeting', front: 'What is an emergency fund?', back: 'Savings set aside to cover 3-6 months of living expenses for unexpected situations like job loss, medical emergencies, or major repairs.' },
    { category: 'budgeting', front: 'What is a zero-based budget?', back: 'A budgeting method where your income minus expenses equals zero. Every dollar is assigned a specific purpose.' },
    { category: 'budgeting', front: 'What is the envelope budgeting system?', back: 'A cash-based budgeting method where you allocate specific amounts of cash into envelopes for different spending categories.' },

    // Credit & Debt
    { category: 'credit', front: 'What is a credit score?', back: 'A numerical representation (300-850) of your creditworthiness based on payment history, credit utilization, credit history length, credit mix, and new credit.' },
    { category: 'credit', front: 'What is credit utilization?', back: 'The percentage of available credit you\'re using. It\'s calculated by dividing your total credit card balances by your total credit limits. Below 30% is ideal.' },
    { category: 'credit', front: 'What is APR?', back: 'Annual Percentage Rate - the yearly cost of borrowing money, including interest and fees. It represents the true cost of a loan or credit card.' },
    { category: 'credit', front: 'What is the difference between APR and APY?', back: 'APR is the annual cost of borrowing. APY (Annual Percentage Yield) is what you earn on savings, including compound interest.' },
    { category: 'credit', front: 'What is the debt snowball method?', back: 'A debt payoff strategy where you pay off debts from smallest to largest balance, regardless of interest rate, to build momentum and motivation.' },
    { category: 'credit', front: 'What is the debt avalanche method?', back: 'A debt payoff strategy where you pay off debts from highest to lowest interest rate, saving more money on interest over time.' },

    // Investing
    { category: 'investing', front: 'What is compound interest?', back: 'Interest earned on both the principal amount and previously earned interest. It\'s "interest on interest" and causes exponential growth over time.' },
    { category: 'investing', front: 'What is diversification?', back: 'The practice of spreading investments across different asset classes, sectors, and securities to reduce risk. "Don\'t put all your eggs in one basket."' },
    { category: 'investing', front: 'What is dollar-cost averaging?', back: 'Investing a fixed amount regularly regardless of market price. This reduces the impact of volatility by buying more shares when prices are low and fewer when high.' },
    { category: 'investing', front: 'What is asset allocation?', back: 'The distribution of investments across different asset categories like stocks, bonds, and cash to balance risk and reward based on goals and time horizon.' },
    { category: 'investing', front: 'What is a stock?', back: 'A share of ownership in a company. When you buy stock, you become a partial owner and can benefit from the company\'s growth and profits.' },
    { category: 'investing', front: 'What is a bond?', back: 'A loan you give to a company or government. They pay you interest over time and return your principal at maturity. Generally less risky than stocks.' },
    { category: 'investing', front: 'What is a mutual fund?', back: 'An investment vehicle that pools money from many investors to purchase a diversified portfolio of stocks, bonds, or other securities, managed by professionals.' },
    { category: 'investing', front: 'What is an ETF?', back: 'Exchange-Traded Fund - similar to a mutual fund but trades like a stock on an exchange. Often has lower fees and better tax efficiency.' },
    { category: 'investing', front: 'What is the Rule of 72?', back: 'A quick way to estimate how long it takes to double your money. Divide 72 by your annual return rate. Example: 72 ÷ 8% = 9 years to double.' },

    // Retirement
    { category: 'retirement', front: 'What is a 401(k)?', back: 'An employer-sponsored retirement savings plan with tax advantages. Many employers match contributions (free money!). Contributions are pre-tax.' },
    { category: 'retirement', front: 'What is a Roth IRA?', back: 'A retirement account where you contribute after-tax money, but withdrawals in retirement are tax-free. Great for young earners expecting higher future tax rates.' },
    { category: 'retirement', front: 'What is a Traditional IRA?', back: 'A retirement account where contributions may be tax-deductible now, but you pay taxes on withdrawals in retirement. Good if you expect lower taxes in retirement.' },
    { category: 'retirement', front: 'What is employer matching?', back: 'When your employer contributes to your 401(k) based on your contributions, typically 50-100% of what you contribute up to a certain percentage. It\'s free money!' },
    { category: 'retirement', front: 'What is the 4% rule?', back: 'A retirement guideline suggesting you can withdraw 4% of your retirement savings annually without running out of money over a 30-year retirement.' },

    // General Finance
    { category: 'general', front: 'What is inflation?', back: 'The rate at which the general level of prices for goods and services rises, reducing purchasing power over time. Your money buys less in the future.' },
    { category: 'general', front: 'What is liquidity?', back: 'How quickly and easily an asset can be converted to cash without significantly affecting its value. Cash is the most liquid asset.' },
    { category: 'general', front: 'What is net worth?', back: 'Your total assets (what you own) minus your total liabilities (what you owe). It\'s a snapshot of your overall financial health.' },
    { category: 'general', front: 'What is passive income?', back: 'Money earned regularly with little to no effort to maintain it, such as rental income, dividends, or royalties.' },
    { category: 'general', front: 'What is FDIC insurance?', back: 'Federal Deposit Insurance Corporation protection that insures bank deposits up to $250,000 per depositor, per bank, in case the bank fails.' }
  ];

  const categories = [
    { id: 'all', label: 'All Topics', count: flashcards.length },
    { id: 'budgeting', label: 'Budgeting & Saving', count: flashcards.filter(c => c.category === 'budgeting').length },
    { id: 'credit', label: 'Credit & Debt', count: flashcards.filter(c => c.category === 'credit').length },
    { id: 'investing', label: 'Investing', count: flashcards.filter(c => c.category === 'investing').length },
    { id: 'retirement', label: 'Retirement', count: flashcards.filter(c => c.category === 'retirement').length },
    { id: 'general', label: 'General Finance', count: flashcards.filter(c => c.category === 'general').length }
  ];

  const filteredCards = selectedCategory === 'all'
    ? flashcards
    : flashcards.filter(card => card.category === selectedCategory);

  const currentCardData = filteredCards[currentCard];
  const progress = ((masteredCards.size / flashcards.length) * 100).toFixed(0);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentCard((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrevious = () => {
    setIsFlipped(false);
    setCurrentCard((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    setCurrentCard(Math.floor(Math.random() * filteredCards.length));
  };

  const handleMastered = () => {
    const cardIndex = flashcards.indexOf(currentCardData);
    setMasteredCards(prev => new Set([...prev, cardIndex]));
    handleNext();
  };

  const getCategoryColor = (category) => {
    const colors = {
      budgeting: 'bg-blue-500',
      credit: 'bg-red-500',
      investing: 'bg-green-500',
      retirement: 'bg-purple-500',
      general: 'bg-yellow-500'
    };
    return colors[category] || 'bg-gray-500';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Study Flashcards</h2>
            <p className="text-gray-600 mt-1">Master key financial concepts</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">Progress</div>
            <div className="text-3xl font-bold text-primary-600">{progress}%</div>
            <div className="text-xs text-gray-500">{masteredCards.size}/{flashcards.length} mastered</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-3">Filter by Topic</h3>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setCurrentCard(0);
                setIsFlipped(false);
              }}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                selectedCategory === cat.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.label} ({cat.count})
            </button>
          ))}
        </div>
      </div>

      {/* Flashcard */}
      <div className="relative" style={{ perspective: '1000px' }}>
        <div
          className={`relative w-full h-96 transition-transform duration-500 cursor-pointer ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          style={{ transformStyle: 'preserve-3d' }}
          onClick={handleFlip}
        >
          {/* Front of Card */}
          <div
            className={`absolute w-full h-full bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl shadow-2xl p-8 flex flex-col items-center justify-center text-white ${
              isFlipped ? 'invisible' : 'visible'
            }`}
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div className={`${getCategoryColor(currentCardData.category)} px-3 py-1 rounded-full text-xs font-semibold mb-4`}>
              {categories.find(c => c.id === currentCardData.category)?.label || 'General'}
            </div>
            <BookOpen className="w-16 h-16 mb-6 opacity-80" />
            <h3 className="text-2xl font-bold text-center mb-4">{currentCardData.front}</h3>
            <p className="text-primary-100 text-sm">Click to reveal answer</p>
          </div>

          {/* Back of Card */}
          <div
            className={`absolute w-full h-full bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center justify-center ${
              isFlipped ? 'visible' : 'invisible'
            }`}
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)'
            }}
          >
            <CheckCircle className="w-16 h-16 text-green-500 mb-6" />
            <p className="text-xl text-gray-800 text-center leading-relaxed">{currentCardData.back}</p>
            <p className="text-gray-500 text-sm mt-6">Click to flip back</p>
          </div>
        </div>
      </div>

      {/* Card Info */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Card {currentCard + 1} of {filteredCards.length}</span>
          <span>{filteredCards.length - currentCard} remaining</span>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handlePrevious}
            className="p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            title="Previous card"
          >
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>

          <button
            onClick={handleShuffle}
            className="p-3 bg-blue-100 hover:bg-blue-200 rounded-lg transition"
            title="Random card"
          >
            <Shuffle className="w-6 h-6 text-blue-600" />
          </button>

          <button
            onClick={handleFlip}
            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-lg transition font-medium flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Flip Card
          </button>

          <button
            onClick={handleMastered}
            className="p-3 bg-green-100 hover:bg-green-200 rounded-lg transition"
            title="Mark as mastered"
          >
            <CheckCircle className="w-6 h-6 text-green-600" />
          </button>

          <button
            onClick={handleNext}
            className="p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            title="Next card"
          >
            <ChevronRight className="w-6 h-6 text-gray-700" />
          </button>
        </div>

        <div className="mt-4 text-center text-sm text-gray-600">
          <p>Use arrow keys: ← Previous | → Next | Space to flip</p>
        </div>
      </div>

      {/* Study Tips */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
        <h3 className="font-bold text-gray-900 mb-3">Study Tips</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2"></div>
            <span><strong>Spaced Repetition:</strong> Review cards multiple times over several days for better retention</span>
          </li>
          <li className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2"></div>
            <span><strong>Active Recall:</strong> Try to answer before flipping to strengthen memory</span>
          </li>
          <li className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2"></div>
            <span><strong>Mark Mastered:</strong> Track which concepts you've mastered to focus on weak areas</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Flashcards;

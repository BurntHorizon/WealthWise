import React, { useState, useEffect } from 'react';
import { Shuffle, CheckCircle, Trophy, RotateCcw } from 'lucide-react';

const MixAndMatch = () => {
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedDefinition, setSelectedDefinition] = useState(null);
  const [matched, setMatched] = useState(new Set());
  const [attempts, setAttempts] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  const [shuffledTerms, setShuffledTerms] = useState([]);
  const [shuffledDefinitions, setShuffledDefinitions] = useState([]);

  const pairs = [
    { term: 'Compound Interest', definition: 'Interest earned on both principal and previously earned interest' },
    { term: 'Credit Utilization', definition: 'Percentage of available credit currently being used' },
    { term: 'Emergency Fund', definition: 'Savings covering 3-6 months of living expenses' },
    { term: 'APR', definition: 'Annual Percentage Rate - yearly cost of borrowing' },
    { term: 'Diversification', definition: 'Spreading investments across different assets to reduce risk' },
    { term: '50/30/20 Rule', definition: '50% needs, 30% wants, 20% savings budget method' },
    { term: 'Dollar-Cost Averaging', definition: 'Investing fixed amounts regularly regardless of price' },
    { term: '401(k)', definition: 'Employer-sponsored retirement savings plan with tax benefits' },
    { term: 'Roth IRA', definition: 'Retirement account with tax-free withdrawals' },
    { term: 'Net Worth', definition: 'Total assets minus total liabilities' },
    { term: 'Inflation', definition: 'Rate at which prices increase, reducing purchasing power' },
    { term: 'Asset Allocation', definition: 'Distribution of investments across different asset classes' }
  ];

  useEffect(() => {
    shuffleGame();
  }, []);

  const shuffleGame = () => {
    const termsCopy = [...pairs];
    const definitionsCopy = [...pairs];

    // Fisher-Yates shuffle
    for (let i = termsCopy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [termsCopy[i], termsCopy[j]] = [termsCopy[j], termsCopy[i]];
    }

    for (let i = definitionsCopy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [definitionsCopy[i], definitionsCopy[j]] = [definitionsCopy[j], definitionsCopy[i]];
    }

    setShuffledTerms(termsCopy);
    setShuffledDefinitions(definitionsCopy);
    setMatched(new Set());
    setSelectedTerm(null);
    setSelectedDefinition(null);
    setAttempts(0);
    setGameComplete(false);
  };

  const handleTermClick = (index) => {
    if (matched.has(index) || gameComplete) return;
    setSelectedTerm(index);

    if (selectedDefinition !== null) {
      checkMatch(index, selectedDefinition);
    }
  };

  const handleDefinitionClick = (index) => {
    if (matched.has(index) || gameComplete) return;
    setSelectedDefinition(index);

    if (selectedTerm !== null) {
      checkMatch(selectedTerm, index);
    }
  };

  const checkMatch = (termIndex, defIndex) => {
    setAttempts(attempts + 1);

    if (shuffledTerms[termIndex].term === shuffledDefinitions[defIndex].term) {
      // Correct match!
      const newMatched = new Set(matched);
      newMatched.add(termIndex);
      newMatched.add(defIndex);
      setMatched(newMatched);

      if (newMatched.size === pairs.length * 2) {
        setGameComplete(true);
      }
    }

    // Reset selections
    setTimeout(() => {
      setSelectedTerm(null);
      setSelectedDefinition(null);
    }, 1000);
  };

  const getCardClass = (index, type) => {
    const isMatched = matched.has(index);
    const isSelected = type === 'term' ? selectedTerm === index : selectedDefinition === index;

    if (isMatched) {
      return 'bg-green-100 border-green-500 text-green-900 cursor-not-allowed';
    }

    if (isSelected) {
      return 'bg-primary-100 border-primary-500 text-primary-900 scale-105 shadow-lg';
    }

    return 'bg-white border-gray-300 text-gray-900 hover:border-primary-400 hover:shadow-md cursor-pointer';
  };

  const accuracy = attempts > 0 ? ((matched.size / 2 / attempts) * 100).toFixed(0) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Mix & Match Game</h2>
            <p className="text-gray-600 mt-1">Match financial terms with their definitions</p>
          </div>
          <button
            onClick={shuffleGame}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition"
          >
            <Shuffle className="w-5 h-5" />
            New Game
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-sm text-blue-600 font-medium">Matched</div>
            <div className="text-2xl font-bold text-blue-900">{matched.size / 2}/{pairs.length}</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="text-sm text-purple-600 font-medium">Attempts</div>
            <div className="text-2xl font-bold text-purple-900">{attempts}</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-sm text-green-600 font-medium">Accuracy</div>
            <div className="text-2xl font-bold text-green-900">{accuracy}%</div>
          </div>
        </div>
      </div>

      {/* Game Complete */}
      {gameComplete && (
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl shadow-2xl p-8 text-white text-center animate-bounce-in">
          <Trophy className="w-20 h-20 mx-auto mb-4" />
          <h2 className="text-4xl font-bold mb-2">Congratulations!</h2>
          <p className="text-xl text-green-100 mb-4">
            You matched all {pairs.length} pairs in {attempts} attempts!
          </p>
          <p className="text-2xl font-bold mb-6">Accuracy: {accuracy}%</p>
          <button
            onClick={shuffleGame}
            className="bg-white text-green-600 hover:bg-green-50 px-8 py-3 rounded-lg font-bold transition flex items-center gap-2 mx-auto"
          >
            <RotateCcw className="w-5 h-5" />
            Play Again
          </button>
        </div>
      )}

      {/* Game Instructions */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <h3 className="font-bold text-gray-900 mb-2">How to Play</h3>
        <ul className="space-y-1 text-sm text-gray-700">
          <li className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
            <span>Click on a term from the left column</span>
          </li>
          <li className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
            <span>Then click on its matching definition from the right column</span>
          </li>
          <li className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
            <span>Correct matches turn green and stay matched</span>
          </li>
          <li className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
            <span>Match all pairs to win!</span>
          </li>
        </ul>
      </div>

      {/* Game Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Terms Column */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">Terms</h3>
          {shuffledTerms.map((pair, index) => (
            <button
              key={`term-${index}`}
              onClick={() => handleTermClick(index)}
              disabled={matched.has(index) || gameComplete}
              className={`w-full p-4 rounded-lg border-2 transition-all duration-200 text-left font-semibold ${getCardClass(index, 'term')}`}
            >
              <div className="flex items-center justify-between">
                <span>{pair.term}</span>
                {matched.has(index) && (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Definitions Column */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">Definitions</h3>
          {shuffledDefinitions.map((pair, index) => (
            <button
              key={`def-${index}`}
              onClick={() => handleDefinitionClick(index)}
              disabled={matched.has(index) || gameComplete}
              className={`w-full p-4 rounded-lg border-2 transition-all duration-200 text-left ${getCardClass(index, 'definition')}`}
            >
              <div className="flex items-center justify-between">
                <span>{pair.definition}</span>
                {matched.has(index) && (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
        <h3 className="font-bold text-gray-900 mb-3">Pro Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2"></div>
            <span>Read all terms and definitions before starting</span>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2"></div>
            <span>Look for keywords that connect terms to definitions</span>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2"></div>
            <span>Start with the terms you know best</span>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2"></div>
            <span>Challenge yourself to beat your accuracy score</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MixAndMatch;

import React, { useState } from 'react';
import { BookOpen, CheckCircle, XCircle, Award, RefreshCw, TrendingUp } from 'lucide-react';

const FinancialQuiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [quizComplete, setQuizComplete] = useState(false);

  const questions = [
    {
      id: 1,
      question: "What is compound interest?",
      options: [
        "Interest calculated only on the principal amount",
        "Interest calculated on principal plus previously earned interest",
        "A type of savings account",
        "Interest that decreases over time"
      ],
      correctAnswer: 1,
      explanation: "Compound interest is when you earn interest on both your principal and previously earned interest, leading to exponential growth over time."
    },
    {
      id: 2,
      question: "What is a good credit utilization ratio?",
      options: [
        "Above 80%",
        "Around 50%",
        "Below 30%",
        "100%"
      ],
      correctAnswer: 2,
      explanation: "Credit utilization below 30% is ideal. This means using less than 30% of your available credit, which positively impacts your credit score."
    },
    {
      id: 3,
      question: "What is an emergency fund?",
      options: [
        "Money saved for vacation",
        "Savings for 3-6 months of expenses",
        "Money invested in stocks",
        "A credit card limit"
      ],
      correctAnswer: 1,
      explanation: "An emergency fund should cover 3-6 months of living expenses and be kept in a liquid, accessible account for unexpected situations."
    },
    {
      id: 4,
      question: "What does APR stand for?",
      options: [
        "Annual Payment Rate",
        "Annual Percentage Rate",
        "Average Principal Rate",
        "Applied Payment Ratio"
      ],
      correctAnswer: 1,
      explanation: "APR (Annual Percentage Rate) represents the yearly cost of borrowing money, including interest and fees."
    },
    {
      id: 5,
      question: "What is diversification in investing?",
      options: [
        "Putting all money in one stock",
        "Spreading investments across different assets",
        "Only investing in bonds",
        "Keeping money in cash"
      ],
      correctAnswer: 1,
      explanation: "Diversification means spreading your investments across different asset classes to reduce risk. Don't put all your eggs in one basket!"
    },
    {
      id: 6,
      question: "What is the 50/30/20 budget rule?",
      options: [
        "50% savings, 30% needs, 20% wants",
        "50% needs, 30% wants, 20% savings",
        "50% wants, 30% needs, 20% debt",
        "50% debt, 30% savings, 20% needs"
      ],
      correctAnswer: 1,
      explanation: "The 50/30/20 rule suggests allocating 50% of income to needs, 30% to wants, and 20% to savings/debt repayment."
    },
    {
      id: 7,
      question: "What is a good credit score range?",
      options: [
        "300-500",
        "500-600",
        "670-850",
        "100-300"
      ],
      correctAnswer: 2,
      explanation: "Credit scores range from 300-850. A score of 670-739 is considered good, 740-799 very good, and 800+ excellent."
    },
    {
      id: 8,
      question: "What is dollar-cost averaging?",
      options: [
        "Buying stocks at the lowest price",
        "Investing a fixed amount regularly regardless of price",
        "Selling stocks when they're high",
        "Avoiding market volatility"
      ],
      correctAnswer: 1,
      explanation: "Dollar-cost averaging means investing a fixed amount regularly, which helps reduce the impact of market volatility by buying more shares when prices are low and fewer when high."
    },
    {
      id: 9,
      question: "What is a 401(k)?",
      options: [
        "A type of credit card",
        "An employer-sponsored retirement account",
        "A savings account",
        "A loan program"
      ],
      correctAnswer: 1,
      explanation: "A 401(k) is an employer-sponsored retirement savings plan that offers tax advantages. Many employers match contributions, which is free money!"
    },
    {
      id: 10,
      question: "What is the difference between a debit and credit card?",
      options: [
        "No difference",
        "Debit uses your money, credit is borrowed money",
        "Credit is safer than debit",
        "Debit has higher fees"
      ],
      correctAnswer: 1,
      explanation: "A debit card uses money directly from your bank account, while a credit card is borrowed money you must pay back, often with interest if not paid in full."
    }
  ];

  const handleAnswerSelect = (answerIndex) => {
    if (selectedAnswer === null) {
      setSelectedAnswer(answerIndex);
      setShowResult(true);

      const isCorrect = answerIndex === questions[currentQuestion].correctAnswer;
      if (isCorrect) {
        setScore(score + 1);
      }

      setAnswers([...answers, {
        question: currentQuestion,
        selected: answerIndex,
        correct: isCorrect
      }]);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      setQuizComplete(true);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setAnswers([]);
    setQuizComplete(false);
  };

  const getScoreMessage = () => {
    const percentage = (score / questions.length) * 100;
    if (percentage >= 90) return { message: "Outstanding! You're a financial wizard!", color: "text-green-600" };
    if (percentage >= 70) return { message: "Great job! You have solid financial knowledge.", color: "text-blue-600" };
    if (percentage >= 50) return { message: "Good effort! Keep learning to improve.", color: "text-yellow-600" };
    return { message: "Keep studying! Financial literacy is a journey.", color: "text-orange-600" };
  };

  if (quizComplete) {
    const scoreMessage = getScoreMessage();
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl shadow-2xl p-8 text-white text-center">
          <Award className="w-20 h-20 mx-auto mb-4" />
          <h2 className="text-4xl font-bold mb-4">Quiz Complete!</h2>
          <div className="text-6xl font-bold mb-4">{score}/{questions.length}</div>
          <div className="text-2xl mb-6">{percentage}% Correct</div>
          <p className={`text-xl mb-8 ${scoreMessage.color} bg-white px-6 py-3 rounded-lg`}>
            {scoreMessage.message}
          </p>

          <button
            onClick={handleRestart}
            className="bg-white text-primary-600 font-bold py-3 px-8 rounded-lg hover:bg-gray-100 transition inline-flex items-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            Take Quiz Again
          </button>
        </div>

        {/* Review Answers */}
        <div className="mt-8 space-y-4">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Review Your Answers</h3>
          {questions.map((q, index) => {
            const userAnswer = answers.find(a => a.question === index);
            return (
              <div key={q.id} className={`bg-white rounded-lg p-6 border-l-4 ${userAnswer?.correct ? 'border-green-500' : 'border-red-500'}`}>
                <div className="flex items-start gap-3">
                  {userAnswer?.correct ? (
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 mb-2">{index + 1}. {q.question}</p>
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Your answer:</span> {q.options[userAnswer?.selected]}
                    </p>
                    {!userAnswer?.correct && (
                      <p className="text-sm text-green-600 mb-2">
                        <span className="font-medium">Correct answer:</span> {q.options[q.correctAnswer]}
                      </p>
                    )}
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded mt-2">
                      <span className="font-medium">Explanation:</span> {q.explanation}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary-100 rounded-lg p-3">
              <BookOpen className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Financial Literacy Quiz</h1>
              <p className="text-gray-600">Test your financial knowledge</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">Question {currentQuestion + 1} of {questions.length}</div>
            <div className="text-2xl font-bold text-primary-600">{score} Points</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{question.question}</h2>

        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrect = index === question.correctAnswer;
            const showCorrect = showResult && isCorrect;
            const showIncorrect = showResult && isSelected && !isCorrect;

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                disabled={showResult}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  showCorrect ? 'border-green-500 bg-green-50' :
                  showIncorrect ? 'border-red-500 bg-red-50' :
                  isSelected ? 'border-primary-500 bg-primary-50' :
                  'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                } ${showResult ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{option}</span>
                  {showCorrect && <CheckCircle className="w-6 h-6 text-green-600" />}
                  {showIncorrect && <XCircle className="w-6 h-6 text-red-600" />}
                </div>
              </button>
            );
          })}
        </div>

        {showResult && (
          <div className={`p-4 rounded-lg mb-6 ${
            selectedAnswer === question.correctAnswer ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'
          }`}>
            <p className="font-semibold text-gray-900 mb-2">
              {selectedAnswer === question.correctAnswer ? '✓ Correct!' : 'Learn More:'}
            </p>
            <p className="text-gray-700">{question.explanation}</p>
          </div>
        )}

        {showResult && (
          <button
            onClick={handleNext}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
          >
            {currentQuestion < questions.length - 1 ? (
              <>Next Question →</>
            ) : (
              <>View Results <Award className="w-5 h-5" /></>
            )}
          </button>
        )}
      </div>

      {/* Tips Section */}
      <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-bold text-gray-900 mb-2">Financial Tip</h3>
            <p className="text-sm text-gray-700">
              Financial literacy is key to building wealth. Understanding concepts like compound interest,
              budgeting, and investing can help you make smarter money decisions and achieve your financial goals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialQuiz;

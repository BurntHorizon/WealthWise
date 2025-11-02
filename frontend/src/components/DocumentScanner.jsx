import React, { useState } from 'react';
import { Upload, FileText, Camera, Sparkles, CheckCircle, AlertCircle, X, TrendingUp, DollarSign } from 'lucide-react';

const DocumentScanner = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  const supportedTypes = [
    { type: 'Bank Statement', description: 'Checking or savings account statements', icon: DollarSign },
    { type: 'Pay Stub', description: 'Salary or wage statements', icon: FileText },
    { type: 'Tax Return', description: 'W-2, 1099, or tax documents', icon: FileText },
    { type: 'Investment Statement', description: 'Brokerage or 401(k) statements', icon: TrendingUp },
    { type: 'Credit Card Statement', description: 'Monthly credit card bills', icon: FileText },
    { type: 'Loan Document', description: 'Mortgage, auto, or personal loans', icon: FileText }
  ];

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload an image (JPG, PNG, WEBP) or PDF file');
      return;
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setSelectedFile(file);
    setError('');
    setAnalysis(null);

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setAnalyzing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('document', selectedFile);

      const userId = localStorage.getItem('userId');
      const response = await fetch('http://localhost:8000/api/documents/analyze', {
        method: 'POST',
        headers: {
          'X-User-Id': userId
        },
        body: formData
      });

      if (!response.ok) throw new Error('Failed to analyze document');

      const data = await response.json();
      setAnalysis(data);
    } catch (err) {
      setError('Failed to analyze document. Please try again.');
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreview(null);
    setAnalysis(null);
    setError('');
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'border-red-500 bg-red-50',
      medium: 'border-yellow-500 bg-yellow-50',
      low: 'border-green-500 bg-green-50'
    };
    return colors[priority] || 'border-gray-500 bg-gray-50';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl shadow-2xl p-8 text-white">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 rounded-xl p-3">
            <Camera className="w-12 h-12" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">AI Document Scanner</h1>
            <p className="text-indigo-100 text-lg mt-2">Upload financial documents for instant AI-powered analysis</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">Google Gemini</div>
            <div className="text-sm text-indigo-100">AI-Powered Analysis</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">Instant</div>
            <div className="text-sm text-indigo-100">Results in Seconds</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="text-3xl font-bold">Smart</div>
            <div className="text-sm text-indigo-100">Contextual Insights</div>
          </div>
        </div>
      </div>

      {/* Supported Documents */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Supported Documents</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {supportedTypes.map((doc, index) => {
            const Icon = doc.icon;
            return (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="bg-indigo-100 rounded-lg p-2">
                  <Icon className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{doc.type}</p>
                  <p className="text-sm text-gray-600">{doc.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        {!selectedFile ? (
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Upload Document</h3>
            <label className="block">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition">
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-900 mb-2">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-600 mb-4">Supports JPG, PNG, WEBP, PDF (Max 10MB)</p>
                <input
                  type="file"
                  className="hidden"
                  accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
                  onChange={handleFileSelect}
                />
              </div>
            </label>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Selected Document</h3>
              <button
                onClick={handleClear}
                className="text-gray-600 hover:text-gray-800 p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview */}
            <div className="bg-gray-50 rounded-lg p-6 mb-4">
              {preview ? (
                <img
                  src={preview}
                  alt="Document preview"
                  className="max-w-full max-h-96 mx-auto rounded-lg shadow-md"
                />
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}
            </div>

            {/* Analyze Button */}
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white py-4 rounded-lg font-bold text-lg flex items-center justify-center gap-3 transition disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  Analyze with AI
                </>
              )}
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-800">{error}</p>
          </div>
        )}
      </div>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6">
          {/* Document Type */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-green-100 rounded-lg p-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Analysis Complete!</h3>
                <p className="text-gray-600">Document Type: {analysis.document_type}</p>
              </div>
            </div>
          </div>

          {/* Key Information */}
          {analysis.key_information && Object.keys(analysis.key_information).length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Key Information Extracted</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(analysis.key_information).map(([key, value], index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 font-medium mb-1">
                      {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </p>
                    <p className="text-lg font-bold text-gray-900">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          {analysis.summary && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-3">Document Summary</h3>
              <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
            </div>
          )}

          {/* AI Insights */}
          {analysis.insights && analysis.insights.length > 0 && (
            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl shadow-lg p-6 border border-purple-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-purple-600 rounded-lg p-2">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">AI-Powered Insights</h3>
                  <p className="text-sm text-gray-600">Personalized recommendations based on your document and account data</p>
                </div>
              </div>
              <div className="space-y-3">
                {analysis.insights.map((insight, index) => (
                  <div key={index} className={`p-4 rounded-lg border-l-4 ${getPriorityColor(insight.priority)}`}>
                    <h4 className="font-bold text-gray-900 mb-1">{insight.title}</h4>
                    <p className="text-sm text-gray-700">{insight.description}</p>
                    <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-full font-semibold ${
                      insight.priority === 'high' ? 'bg-red-200 text-red-800' :
                      insight.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-green-200 text-green-800'
                    }`}>
                      {insight.priority.toUpperCase()} PRIORITY
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Items */}
          {analysis.action_items && analysis.action_items.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Recommended Actions</h3>
              <div className="space-y-2">
                {analysis.action_items.map((action, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm">
                      {index + 1}
                    </div>
                    <p className="text-gray-700">{action}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Security Notice */}
      <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600 text-center">
        <p className="font-semibold mb-1">🔒 Your Privacy Matters</p>
        <p>Documents are analyzed securely using Google Gemini AI. We do not store your uploaded files.</p>
        <p className="mt-1">All analysis happens in real-time and data is kept confidential.</p>
      </div>
    </div>
  );
};

export default DocumentScanner;

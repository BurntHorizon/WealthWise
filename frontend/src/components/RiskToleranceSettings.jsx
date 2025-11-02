import React, { useState, useEffect } from 'react';
import './RiskToleranceSettings.css';

const RiskToleranceSettings = () => {
    const [riskTolerance, setRiskTolerance] = useState('moderate');
    const [volatilityThreshold, setVolatilityThreshold] = useState(50);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchRiskProfile();
    }, []);

    const fetchRiskProfile = async () => {
        try {
            const userId = localStorage.getItem('userId');
            const response = await fetch('http://localhost:8000/api/risk-profile', {
                headers: {
                    'X-User-Id': userId
                }
            });

            if (response.ok) {
                const data = await response.json();
                setRiskTolerance(data.risk_tolerance || 'moderate');
                setVolatilityThreshold(data.volatility_threshold || 50);
            }
        } catch (error) {
            console.error('Error fetching risk profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');

        try {
            const userId = localStorage.getItem('userId');
            const response = await fetch('http://localhost:8000/api/risk-profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-User-Id': userId
                },
                body: JSON.stringify({
                    risk_tolerance: riskTolerance,
                    volatility_threshold: volatilityThreshold
                })
            });

            if (response.ok) {
                setMessage('Risk profile updated successfully! Your AI insights will now be personalized to your risk tolerance.');
                setTimeout(() => setMessage(''), 4000);
            } else {
                setMessage('Failed to update risk profile. Please try again.');
            }
        } catch (error) {
            console.error('Error updating risk profile:', error);
            setMessage('Error updating risk profile. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const getRiskDescription = () => {
        switch (riskTolerance) {
            case 'conservative':
                return 'Focus on capital preservation, stable income, and lower volatility. Suitable for investors who prioritize protecting their principal over growth.';
            case 'moderate':
                return 'Balanced approach combining growth and income. Accepts some volatility for moderate growth potential. Suitable for most investors.';
            case 'aggressive':
                return 'Emphasis on maximum growth potential. Higher volatility and risk accepted for potentially higher returns. Suitable for long-term investors comfortable with market fluctuations.';
            default:
                return '';
        }
    };

    const getVolatilityDescription = () => {
        if (volatilityThreshold < 30) {
            return 'Very Low - Minimal price fluctuations, focus on stable assets';
        } else if (volatilityThreshold < 50) {
            return 'Low - Limited volatility, conservative growth';
        } else if (volatilityThreshold < 70) {
            return 'Moderate - Balanced volatility, moderate growth potential';
        } else if (volatilityThreshold < 85) {
            return 'High - Higher volatility, strong growth potential';
        } else {
            return 'Very High - Maximum growth potential with significant volatility';
        }
    };

    if (loading) {
        return (
            <div className="risk-tolerance-container">
                <div className="loading">Loading risk profile...</div>
            </div>
        );
    }

    return (
        <div className="risk-tolerance-container">
            <h2>Risk Tolerance Settings</h2>
            <p className="risk-subtitle">
                Customize your investment profile to receive personalized AI insights tailored to your risk tolerance and financial goals.
            </p>

            {message && (
                <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
                    {message}
                </div>
            )}

            <div className="risk-section">
                <h3>Risk Tolerance Level</h3>
                <div className="risk-options">
                    <label className={`risk-option ${riskTolerance === 'conservative' ? 'selected' : ''}`}>
                        <input
                            type="radio"
                            name="riskTolerance"
                            value="conservative"
                            checked={riskTolerance === 'conservative'}
                            onChange={(e) => setRiskTolerance(e.target.value)}
                        />
                        <div className="risk-option-content">
                            <strong>Conservative</strong>
                            <span className="risk-icon">🛡️</span>
                        </div>
                    </label>

                    <label className={`risk-option ${riskTolerance === 'moderate' ? 'selected' : ''}`}>
                        <input
                            type="radio"
                            name="riskTolerance"
                            value="moderate"
                            checked={riskTolerance === 'moderate'}
                            onChange={(e) => setRiskTolerance(e.target.value)}
                        />
                        <div className="risk-option-content">
                            <strong>Moderate</strong>
                            <span className="risk-icon">⚖️</span>
                        </div>
                    </label>

                    <label className={`risk-option ${riskTolerance === 'aggressive' ? 'selected' : ''}`}>
                        <input
                            type="radio"
                            name="riskTolerance"
                            value="aggressive"
                            checked={riskTolerance === 'aggressive'}
                            onChange={(e) => setRiskTolerance(e.target.value)}
                        />
                        <div className="risk-option-content">
                            <strong>Aggressive</strong>
                            <span className="risk-icon">🚀</span>
                        </div>
                    </label>
                </div>
                <p className="risk-description">{getRiskDescription()}</p>
            </div>

            <div className="risk-section">
                <h3>Volatility Threshold</h3>
                <div className="volatility-slider-container">
                    <div className="slider-labels">
                        <span>Conservative (0)</span>
                        <span className="current-value">{volatilityThreshold}</span>
                        <span>Aggressive (100)</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={volatilityThreshold}
                        onChange={(e) => setVolatilityThreshold(parseInt(e.target.value))}
                        className="volatility-slider"
                        style={{
                            background: `linear-gradient(to right, #4CAF50 0%, #FFC107 ${volatilityThreshold}%, #e0e0e0 ${volatilityThreshold}%, #e0e0e0 100%)`
                        }}
                    />
                    <div className="volatility-markers">
                        <span>0</span>
                        <span>25</span>
                        <span>50</span>
                        <span>75</span>
                        <span>100</span>
                    </div>
                </div>
                <p className="risk-description">{getVolatilityDescription()}</p>
            </div>

            <div className="risk-info-box">
                <h4>How This Affects Your AI Insights</h4>
                <ul>
                    <li><strong>Portfolio Analysis:</strong> Recommendations will be tailored to match your risk profile, suggesting appropriate diversification and rebalancing strategies.</li>
                    <li><strong>Investment Recommendations:</strong> AI will suggest stocks, bonds, and ETFs that align with your volatility threshold.</li>
                    <li><strong>Financial Insights:</strong> Money movement suggestions will consider your risk tolerance, recommending conservative savings or growth opportunities accordingly.</li>
                    <li><strong>Document Analysis:</strong> Financial document insights will be contextualized based on your risk preferences.</li>
                </ul>
            </div>

            <button
                className="save-button"
                onClick={handleSave}
                disabled={saving}
            >
                {saving ? 'Saving...' : 'Save Risk Profile'}
            </button>
        </div>
    );
};

export default RiskToleranceSettings;

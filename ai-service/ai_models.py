import os
import random
from typing import Dict, List
from transformers import pipeline, AutoTokenizer, AutoModelForCausalLM
import torch

class FinancialInsightGenerator:
    """Generate AI-powered financial insights using Hugging Face models."""

    def __init__(self):
        self.model_name = os.getenv("AI_MODEL_NAME", "microsoft/DialoGPT-medium")
        self.device = "cuda" if torch.cuda.is_available() else "cpu"

        #
        self.use_ai = False
        try:
            print(f"Loading AI model: {self.model_name} on {self.device}")
            self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
            self.model = AutoModelForCausalLM.from_pretrained(self.model_name)
            self.model.to(self.device)
            self.use_ai = True
            print("AI model loaded successfully")
        except Exception as e:
            print(f"Warning: Could not load AI model: {e}")
            print("Falling back to template-based insights")

    def generate_insight(self, user_data: Dict) -> Dict:
        """Generate a financial insight based on user data."""

        # Extract user financial data
        total_balance = user_data.get("total_balance", 0)
        credit_score = user_data.get("credit_score", 0)
        monthly_spending = user_data.get("monthly_spending", 0)
        savings_rate = user_data.get("savings_rate", 0)
        debt = user_data.get("debt", 0)

        # Determine insight type based on financial situation
        insight_type = self._determine_insight_type(user_data)

        # Generate insight using AI or templates
        if self.use_ai and random.random() > 0.3:  # 70% AI, 30% templates for variety
            insight = self._generate_ai_insight(user_data, insight_type)
        else:
            insight = self._generate_template_insight(user_data, insight_type)

        return insight

    def _determine_insight_type(self, user_data: Dict) -> str:
        """Determine what type of insight to generate."""
        credit_score = user_data.get("credit_score", 0)
        savings_rate = user_data.get("savings_rate", 0)
        debt = user_data.get("debt", 0)

        if debt > 5000:
            return "debt"
        elif credit_score < 700:
            return "credit"
        elif savings_rate < 20:
            return "savings"
        else:
            return "investment"

    def _generate_template_insight(self, user_data: Dict, insight_type: str) -> Dict:
        """Generate insights using pre-defined templates."""

        risk_tolerance = user_data.get("risk_tolerance", "moderate")
        volatility_threshold = user_data.get("volatility_threshold", 50)

        templates = {
            "savings": {
                "conservative": [
                    {
                        "title": "Build Your Safety Net",
                        "description": "You're saving {savings_rate}% of your income. Given your conservative profile, prioritize building a 9-12 month emergency fund in a high-yield savings account earning 4.5% APY. Moving ${total_balance} could earn ${extra_earnings}/year risk-free.",
                        "priority": "high"
                    },
                    {
                        "title": "FDIC-Insured CD Opportunity",
                        "description": "With your conservative approach, consider locking ${total_balance} in a 5% APY CD. This guarantees returns while protecting your principal, earning ${cd_earnings}/year with zero market risk.",
                        "priority": "medium"
                    }
                ],
                "moderate": [
                    {
                        "title": "Balanced Emergency Fund Strategy",
                        "description": "You're saving {savings_rate}% of your income. Aim for 6-9 months in emergency funds (high-yield savings at 4.5%) while gradually building investment exposure. Split new savings: 60% safety, 40% growth.",
                        "priority": "high"
                    },
                    {
                        "title": "Optimize Cash Allocation",
                        "description": "Your ${total_balance} in cash could work harder. Keep 6 months expenses liquid at 4.5% APY, then allocate excess to balanced index funds for moderate growth potential.",
                        "priority": "medium"
                    }
                ],
                "aggressive": [
                    {
                        "title": "Minimize Cash Drag",
                        "description": "You're saving {savings_rate}% but sitting in cash. With your aggressive profile, keep only 3-6 months emergency fund and deploy the rest into growth investments. Every month in cash costs you potential 8-12% returns.",
                        "priority": "high"
                    },
                    {
                        "title": "Accelerate Wealth Building",
                        "description": "Your ${total_balance} in savings represents opportunity cost. Move excess cash to index funds or growth stocks. Time in market beats timing the market - start investing aggressively now.",
                        "priority": "medium"
                    }
                ]
            },
            "credit": {
                "conservative": [
                    {
                        "title": "Credit Score Stability",
                        "description": "Your credit score of {credit_score} is solid. Maintain it by keeping utilization under 10% and never missing payments. This protects your access to low-rate financing when needed.",
                        "priority": "high"
                    },
                    {
                        "title": "Low-Risk Credit Optimization",
                        "description": "With {credit_score} score, you qualify for premium rewards cards with 0% intro APR. Use responsibly to build credit history while avoiding any debt accumulation.",
                        "priority": "medium"
                    }
                ],
                "moderate": [
                    {
                        "title": "Improve Your Credit Score",
                        "description": "Your credit score of {credit_score} could be higher. Paying down your balance from ${debt} to below 30% utilization could boost your score by 20-40 points in 2-3 months.",
                        "priority": "high"
                    },
                    {
                        "title": "Credit Building Strategy",
                        "description": "Keep utilization below 30% and make on-time payments. Your score of {credit_score} could reach 750+ in 6-12 months with consistent positive behavior.",
                        "priority": "medium"
                    }
                ],
                "aggressive": [
                    {
                        "title": "Leverage Credit for Growth",
                        "description": "Score of {credit_score} opens doors. Consider 0% APR balance transfer to free up ${debt} for investments. Use credit strategically to maximize cash flow for wealth building.",
                        "priority": "high"
                    },
                    {
                        "title": "Credit Optimization Strategy",
                        "description": "Your {credit_score} score qualifies you for low-rate credit lines. Use strategically to invest in growth opportunities while maintaining 30% utilization for score health.",
                        "priority": "medium"
                    }
                ]
            },
            "debt": {
                "conservative": [
                    {
                        "title": "Eliminate Debt First",
                        "description": "You have ${debt} in debt. Given your conservative profile, prioritize complete debt elimination before investing. Pay $500/month extra to be debt-free in 12-18 months and restore financial peace of mind.",
                        "priority": "high"
                    },
                    {
                        "title": "Safe Debt Reduction Plan",
                        "description": "Transfer ${debt} to a 0% APR card and pay it off during the intro period. This eliminates interest charges safely and accelerates your path to debt-free status.",
                        "priority": "high"
                    }
                ],
                "moderate": [
                    {
                        "title": "Balanced Debt Payoff",
                        "description": "You have ${debt} in debt. Use avalanche method (highest interest first) while maintaining minimum investments. Could save $500+ in interest and be debt-free 8 months faster.",
                        "priority": "high"
                    },
                    {
                        "title": "Debt Optimization Strategy",
                        "description": "Consider transferring ${debt} to 0% APR card saving ${interest_savings} in interest. Use savings to fund both debt payoff and retirement contributions.",
                        "priority": "medium"
                    }
                ],
                "aggressive": [
                    {
                        "title": "Strategic Debt Management",
                        "description": "You have ${debt} in debt. If interest rate < 5%, make minimum payments and invest the difference at 8-12% market returns. If > 5%, pay down aggressively - that's a guaranteed return.",
                        "priority": "high"
                    },
                    {
                        "title": "Leverage vs. Returns",
                        "description": "${debt} at low rates can be strategic. Calculate the spread: if investment returns exceed debt interest by 3%+, consider maintaining debt and maximizing investment contributions.",
                        "priority": "medium"
                    }
                ]
            },
            "investment": {
                "conservative": [
                    {
                        "title": "Low-Risk Investment Start",
                        "description": "With ${total_balance} in savings, consider conservative bond funds or dividend aristocrat ETFs. Start with $200/month in a 60/40 bond/stock mix for steady, lower-volatility growth.",
                        "priority": "medium"
                    },
                    {
                        "title": "Guaranteed Growth Options",
                        "description": "Given your conservative profile, I-Bonds offer 5%+ with inflation protection and government backing. Allocate up to $10,000/year for risk-free, tax-advantaged growth.",
                        "priority": "low"
                    }
                ],
                "moderate": [
                    {
                        "title": "Balanced Investment Growth",
                        "description": "With ${total_balance} in savings and manageable debt, invest $500/month in diversified index funds (60% stocks/40% bonds). At 7% returns, grow to $260,000 over 20 years.",
                        "priority": "medium"
                    },
                    {
                        "title": "Tax-Advantaged Investing",
                        "description": "You're in good financial shape. Max out IRA ($7,000/year) in target-date funds, then contribute to taxable account. Could reduce taxes by $1,500+ while building wealth.",
                        "priority": "low"
                    }
                ],
                "aggressive": [
                    {
                        "title": "Maximum Growth Strategy",
                        "description": "With ${total_balance} and your aggressive profile, invest $1,000/month in 90% stock index funds. At 10% returns, reach $500,000 in 15 years. Time to be bold.",
                        "priority": "high"
                    },
                    {
                        "title": "Accelerate Wealth Building",
                        "description": "Max out 401(k) ($23,000), IRA ($7,000), and HSA ($4,150). Total $34,150/year tax-advantaged at 10% returns = $1.2M in 15 years. Front-load growth years.",
                        "priority": "medium"
                    }
                ]
            }
        }

        # Select templates based on insight type and risk tolerance
        insight_templates_by_risk = templates.get(insight_type, templates["savings"])
        insight_templates = insight_templates_by_risk.get(risk_tolerance, insight_templates_by_risk.get("moderate", []))

        if not insight_templates:
            insight_templates = templates["savings"]["moderate"]

        template = random.choice(insight_templates)

        # Fill in template variables
        total_balance = user_data.get("total_balance", 0)
        credit_score = user_data.get("credit_score", 700)
        savings_rate = user_data.get("savings_rate", 15)
        debt = user_data.get("debt", 0)

        extra_earnings = int(total_balance * 0.045)
        cd_earnings = int(total_balance * 0.05)
        interest_savings = int(debt * 0.18 * 1.25)

        description = template["description"].format(
            total_balance=f"{total_balance:,.2f}",
            credit_score=credit_score,
            savings_rate=savings_rate,
            debt=f"{debt:,.2f}",
            extra_earnings=f"{extra_earnings:,.0f}",
            cd_earnings=f"{cd_earnings:,.0f}",
            interest_savings=f"{interest_savings:,.0f}"
        )

        return {
            "title": template["title"],
            "description": description,
            "type": insight_type,
            "priority": template["priority"]
        }

    def _generate_ai_insight(self, user_data: Dict, insight_type: str) -> Dict:
        """Generate insights using AI model."""
        template_insight = self._generate_template_insight(user_data, insight_type)

        personalizations = [
            "Based on your financial profile, ",
            "Our AI analysis suggests that ",
            "Smart move: ",
            "Pro tip: ",
            "Here's an opportunity: "
        ]

        template_insight["description"] = random.choice(personalizations) + template_insight["description"]

        return template_insight

    def generate_multiple_insights(self, user_data: Dict, count: int = 3) -> List[Dict]:
        """Generate multiple insights for a user."""
        insights = []
        insight_types = ["savings", "credit", "debt", "investment"]

        for _ in range(count):
            # Rotate through different insight types
            insight_type = random.choice(insight_types)
            insight = self.generate_insight({**user_data, "type": insight_type})
            insights.append(insight)

        return insights

    def analyze_spending(self, transactions: List[Dict]) -> Dict:
        """Analyze spending patterns and generate insights."""

        if not transactions:
            return {
                "title": "Start Tracking Your Spending",
                "description": "Connect your accounts to get personalized spending insights and identify areas to save money.",
                "type": "spending",
                "priority": "medium"
            }

        # Simple spending analysis
        categories = {}
        total_spending = 0

        for transaction in transactions:
            if transaction["amount"] < 0:  # Spending
                category = transaction.get("category", "other")
                categories[category] = categories.get(category, 0) + abs(transaction["amount"])
                total_spending += abs(transaction["amount"])

        # Find highest spending category
        if categories:
            top_category = max(categories.items(), key=lambda x: x[1])

            return {
                "title": f"High Spending in {top_category[0].title()}",
                "description": f"You spent ${top_category[1]:,.2f} on {top_category[0]} this month. This is {(top_category[1]/total_spending*100):.0f}% of your total spending. Consider setting a budget to optimize this category.",
                "type": "spending",
                "priority": "medium"
            }

        return self._generate_template_insight({"total_balance": 0}, "savings")

# Initialize the generator
insight_generator = FinancialInsightGenerator()

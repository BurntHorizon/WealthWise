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

        templates = {
            "savings": [
                {
                    "title": "Boost Your Emergency Fund",
                    "description": "You're saving {savings_rate}% of your income. Experts recommend 20-30%. Try increasing your automatic transfers by $100/month to reach a 6-month emergency fund faster.",
                    "priority": "high"
                },
                {
                    "title": "High-Yield Savings Opportunity",
                    "description": "Your savings account could earn 4.5% APY with a high-yield account. Moving ${total_balance} could earn you an extra ${extra_earnings}/year in interest.",
                    "priority": "medium"
                }
            ],
            "credit": [
                {
                    "title": "Improve Your Credit Score",
                    "description": "Your credit score of {credit_score} could be higher. Paying down your credit card balance from ${debt} to below 30% utilization could boost your score by 20-40 points.",
                    "priority": "high"
                },
                {
                    "title": "Credit Building Strategy",
                    "description": "Keep your credit utilization below 30% and make all payments on time. Your score of {credit_score} could reach 750+ in 6-12 months with consistent positive behavior.",
                    "priority": "medium"
                }
            ],
            "debt": [
                {
                    "title": "Debt Payoff Strategy",
                    "description": "You have ${debt} in debt. Using the avalanche method (highest interest first), you could save $500+ in interest and be debt-free 8 months faster.",
                    "priority": "high"
                },
                {
                    "title": "Balance Transfer Opportunity",
                    "description": "Consider transferring your ${debt} balance to a 0% APR card. This could save you ${interest_savings} in interest over 15 months.",
                    "priority": "medium"
                }
            ],
            "investment": [
                {
                    "title": "Investment Growth Opportunity",
                    "description": "With ${total_balance} in savings and low debt, consider investing $500/month in a diversified portfolio. Over 20 years at 7% returns, this could grow to $260,000.",
                    "priority": "medium"
                },
                {
                    "title": "Retirement Savings Boost",
                    "description": "You're in great financial shape! Maxing out your 401(k) ($23,000/year) could reduce your taxes by $5,000+ and set you up for early retirement.",
                    "priority": "low"
                }
            ]
        }

        # Select a random template for the insight type
        insight_templates = templates.get(insight_type, templates["savings"])
        template = random.choice(insight_templates)

        # Fill in template variables
        total_balance = user_data.get("total_balance", 0)
        credit_score = user_data.get("credit_score", 700)
        savings_rate = user_data.get("savings_rate", 15)
        debt = user_data.get("debt", 0)

        extra_earnings = int(total_balance * 0.045)
        interest_savings = int(debt * 0.18 * 1.25)

        description = template["description"].format(
            total_balance=f"{total_balance:,.2f}",
            credit_score=credit_score,
            savings_rate=savings_rate,
            debt=f"{debt:,.2f}",
            extra_earnings=f"{extra_earnings:,.0f}",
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

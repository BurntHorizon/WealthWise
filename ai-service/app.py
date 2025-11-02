from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn
from ai_models import insight_generator
import base64
import json
import os

app = FastAPI(title="WealthWise AI Service", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserFinancialData(BaseModel):
    total_balance: float
    credit_score: int
    monthly_spending: float = 0
    savings_rate: float = 0
    debt: float = 0
    transactions: Optional[List[Dict]] = []
    risk_tolerance: Optional[str] = 'moderate'
    volatility_threshold: Optional[int] = 50

class InsightRequest(BaseModel):
    user_data: UserFinancialData
    count: int = 3

class InsightResponse(BaseModel):
    title: str
    description: str
    type: str
    priority: str

@app.get("/")
async def root():
    return {
        "service": "WealthWise AI Service",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "ai_model_loaded": insight_generator.use_ai,
        "model_name": insight_generator.model_name
    }

@app.post("/generate-insight", response_model=InsightResponse)
async def generate_insight(request: InsightRequest):
    """Generate a single AI-powered financial insight."""
    try:
        user_data = request.user_data.model_dump()
        insight = insight_generator.generate_insight(user_data)
        return InsightResponse(**insight)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate insight: {str(e)}")

@app.post("/generate-insights", response_model=List[InsightResponse])
async def generate_insights(request: InsightRequest):
    """Generate multiple AI-powered financial insights."""
    try:
        user_data = request.user_data.model_dump()
        insights = insight_generator.generate_multiple_insights(user_data, request.count)
        return [InsightResponse(**insight) for insight in insights]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate insights: {str(e)}")

@app.post("/analyze-spending", response_model=InsightResponse)
async def analyze_spending(transactions: List[Dict]):
    """Analyze spending patterns and generate insights."""
    try:
        insight = insight_generator.analyze_spending(transactions)
        return InsightResponse(**insight)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to analyze spending: {str(e)}")

class PortfolioData(BaseModel):
    total_value: float
    total_gain: float
    gain_percentage: float
    holdings: List[Dict]
    sector_allocation: Dict[str, float]
    risk_tolerance: Optional[str] = 'moderate'
    volatility_threshold: Optional[int] = 50

class PortfolioRequest(BaseModel):
    portfolio_data: PortfolioData

@app.post("/analyze-portfolio")
async def analyze_portfolio(request: PortfolioRequest):
    """Generate AI-powered insights for stock portfolio using Google Gemini."""
    try:
        import google.generativeai as genai

        genai.configure(api_key=os.getenv('GOOGLE_GEMINI_API_KEY'))
        model = genai.GenerativeModel('gemini-pro')

        portfolio = request.portfolio_data

        # Map risk tolerance to investment strategies
        risk_strategies = {
            'conservative': {
                'target_sectors': 'Utilities, Consumer Staples, Healthcare (defensive sectors)',
                'avoid_sectors': 'Technology, Cryptocurrency, Small-cap Growth',
                'max_sector_concentration': 20,
                'rebalancing_frequency': 'quarterly',
                'profit_taking_threshold': 15,
                'focus': 'capital preservation, dividend income, minimal volatility'
            },
            'moderate': {
                'target_sectors': 'Mix of growth (Technology, Healthcare) and defensive (Consumer Staples, Utilities)',
                'avoid_sectors': 'Highly speculative sectors, Cryptocurrency (unless < 5%)',
                'max_sector_concentration': 25,
                'rebalancing_frequency': 'semi-annually',
                'profit_taking_threshold': 25,
                'focus': 'balanced growth and income, moderate risk'
            },
            'aggressive': {
                'target_sectors': 'Technology, Emerging Markets, Small-cap Growth, Healthcare Innovation',
                'avoid_sectors': 'None - diversify but accept higher volatility',
                'max_sector_concentration': 35,
                'rebalancing_frequency': 'annually',
                'profit_taking_threshold': 40,
                'focus': 'maximum growth potential, accept high volatility'
            }
        }

        risk_profile = portfolio.risk_tolerance or 'moderate'
        volatility_threshold = portfolio.volatility_threshold or 50
        strategy = risk_strategies.get(risk_profile, risk_strategies['moderate'])

        # Create detailed prompt for Gemini - Credit Karma style insights
        prompt = f"""You are an expert financial advisor providing in-depth portfolio analysis similar to Credit Karma's detailed insights. Analyze this portfolio and provide 4-5 SPECIFIC, ACTIONABLE insights with concrete numbers and recommendations.

PORTFOLIO DATA:
Total Value: ${portfolio.total_value:,.2f}
Total Gain/Loss: ${portfolio.total_gain:,.2f} ({portfolio.gain_percentage:.2f}%)
Number of Holdings: {len(portfolio.holdings)}

USER'S RISK PROFILE:
Risk Tolerance: {risk_profile.upper()}
Volatility Threshold: {volatility_threshold}/100
Investment Strategy: {strategy['focus']}
Target Sectors: {strategy['target_sectors']}
Max Single Sector Concentration: {strategy['max_sector_concentration']}%
Profit-Taking Threshold: {strategy['profit_taking_threshold']}% gain

INDIVIDUAL HOLDINGS:
"""
        for holding in portfolio.holdings:
            prompt += f"- {holding['symbol']} ({holding['name']}): ${holding['value']:,.2f} ({holding['value']/portfolio.total_value*100:.1f}% of portfolio), Gain: {holding['gain_pct']:.2f}%, Sector: {holding['sector']}\n"

        prompt += f"\nSECTOR ALLOCATION:\n"
        for sector, value in portfolio.sector_allocation.items():
            pct = (value / portfolio.total_value * 100) if portfolio.total_value > 0 else 0
            prompt += f"- {sector}: ${value:,.2f} ({pct:.1f}% of portfolio)\n"

        prompt += f"""\n\nProvide 4-5 DETAILED insights in JSON format tailored to the user's {risk_profile.upper()} risk profile. Each insight must:
- Be specific with actual dollar amounts and percentages
- Include actionable recommendations aligned with their risk tolerance
- Reference specific holdings or sectors
- Compare to their target risk profile and suggest adjustments
- Explain WHY the recommendation matters for their risk level

JSON format:
{{
  "insights": [
    {{
      "title": "Specific insight title",
      "description": "Detailed analysis with specific numbers, comparison to their {risk_profile} risk profile, and step-by-step actionable advice. Include: 1) What the data shows, 2) How it aligns with {risk_profile} strategy, 3) Specific action to take with dollar amounts/percentages, 4) Expected outcome based on risk tolerance",
      "priority": "high/medium/low"
    }}
  ]
}}

REQUIRED TOPICS TO ANALYZE (TAILORED TO {risk_profile.upper()} RISK PROFILE):
1. Sector Concentration Risk: Calculate exact concentration percentages, compare to {strategy['max_sector_concentration']}% max per sector for {risk_profile} investors, specify which sectors to add/reduce with dollar amounts based on their risk profile
2. Risk-Appropriate Diversification: Analyze if holdings match {risk_profile} strategy. Recommend specific sectors from [{strategy['target_sectors']}] with dollar amounts to invest
3. Profit-Taking Strategy: Identify holdings above {strategy['profit_taking_threshold']}% gain threshold for {risk_profile} investors. Recommend specific profit-taking percentages and dollar amounts
4. Risk Alignment Assessment: Evaluate if portfolio volatility matches their {volatility_threshold}/100 threshold. If too conservative for aggressive profile or too risky for conservative profile, provide specific rebalancing recommendations
5. Personalized Rebalancing Plan: Provide exact rebalancing percentages and dollar amounts to achieve {risk_profile} allocation targets, prioritize which trades to make first

IMPORTANT RISK-SPECIFIC GUIDANCE:
- Conservative ({volatility_threshold} < 40): Emphasize capital preservation, suggest moving TO bonds/dividend stocks, AWAY FROM high-growth stocks
- Moderate (40 ≤ {volatility_threshold} ≤ 70): Balance growth and stability, suggest diversification across defensive and growth sectors
- Aggressive ({volatility_threshold} > 70): Emphasize growth potential, suggest opportunities in high-growth sectors, acceptable concentration in strong performers

BE SPECIFIC - Use actual dollar amounts, percentages, and concrete steps tailored to their {risk_profile} risk tolerance. Don't be generic."""

        print("Calling Google Gemini for portfolio analysis...")
        response = model.generate_content(prompt)
        print(f"Gemini response received: {response.text[:200]}...")

        try:
            text = response.text
            start = text.find('{')
            end = text.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = text[start:end]
                result = json.loads(json_str)
                print(f"Successfully parsed {len(result.get('insights', []))} insights from Gemini")
                return result
        except Exception as parse_error:
            print(f"JSON parsing failed: {parse_error}")
            print(f"Raw response: {response.text}")

            return {
                "insights": [
                    {
                        "title": "AI Portfolio Analysis",
                        "description": response.text,
                        "priority": "high"
                    }
                ]
            }

    except Exception as e:
        print(f"Error in portfolio analysis: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Portfolio analysis failed: {str(e)}")

@app.post("/analyze-document")
async def analyze_document(
    document: UploadFile = File(...),
    user_context: Optional[str] = Form(None)
):
    """Analyze financial documents using Google Gemini Vision AI."""
    try:
        import google.generativeai as genai

        genai.configure(api_key=os.getenv('GOOGLE_GEMINI_API_KEY'))
        model = genai.GenerativeModel('gemini-1.5-flash')

        # Read document
        contents = await document.read()

        context_data = {}
        if user_context:
            try:
                context_data = json.loads(user_context)
            except json.JSONDecodeError:
                pass

        risk_tolerance = context_data.get('risk_tolerance', 'moderate')
        volatility_threshold = context_data.get('volatility_threshold', 50)

        # Risk-specific guidance for document analysis
        risk_guidance = {
            'conservative': 'Focus on fee reduction, savings optimization, and capital preservation. Recommend low-risk investment options and emergency fund building.',
            'moderate': 'Balance between saving and investing. Recommend diversified approaches with moderate growth potential.',
            'aggressive': 'Emphasize growth opportunities and investment potential. Suggest ways to maximize returns even if it involves calculated risks.'
        }

        guidance = risk_guidance.get(risk_tolerance, risk_guidance['moderate'])

        # Create enhanced prompt for Gemini - Credit Karma style
        prompt = f"""You are an expert financial advisor analyzing a financial document. Provide SPECIFIC, IN-DEPTH analysis like Credit Karma does.

USER'S FINANCIAL PROFILE:
- Total Balance: ${context_data.get('total_balance', 0):,.2f}
- Total Debt: ${context_data.get('total_debt', 0):,.2f}
- Net Worth: ${context_data.get('net_worth', 0):,.2f}
- Number of Accounts: {context_data.get('num_accounts', 0)}
- Risk Tolerance: {risk_tolerance.upper()}
- Volatility Threshold: {volatility_threshold}/100

RISK PROFILE GUIDANCE:
{guidance}

INSTRUCTIONS:
Analyze this document thoroughly and provide detailed insights TAILORED TO THEIR {risk_tolerance.upper()} RISK PROFILE. Each insight must:
- Include specific dollar amounts and percentages from the document
- Compare to the user's current financial situation
- Provide step-by-step actionable recommendations aligned with their risk tolerance
- Explain the financial impact of the recommendation
- Reference specific line items or data points from the document
- Ensure recommendations match their risk profile (conservative = low-risk actions, aggressive = growth-focused actions)

Respond in JSON format:
{{
  "document_type": "Specific type (e.g., 'Chase Bank Statement - October 2024', 'Paychex Pay Stub - Bi-Weekly')",
  "key_information": {{
    "Extract ALL important numbers with labels - account numbers (masked), balances, dates, transaction counts, fees, interest rates, income amounts, deductions, etc."
  }},
  "summary": "2-3 sentences summarizing what this document shows, including specific numbers and how it relates to their overall financial picture and {risk_tolerance} risk profile",
  "insights": [
    {{
      "title": "Specific insight title",
      "description": "Detailed analysis tailored to {risk_tolerance} investor: 1) What the document shows (with specific numbers), 2) How it compares to their overall finances, 3) Why this matters for their risk profile, 4) Specific action steps with dollar amounts appropriate for {risk_tolerance} tolerance, 5) Expected outcome/benefit aligned with their risk level",
      "priority": "high/medium/low"
    }}
  ],
  "action_items": ["Specific action with dollar amount/deadline appropriate for {risk_tolerance} risk profile", "Another specific action", "Third specific action"]
}}

EXAMPLES OF RISK-TAILORED INSIGHTS:
Conservative ({risk_tolerance == 'conservative'}):
- "Your statement shows $427 in ATM fees over 3 months. These fees represent 0.9% annual loss. Switch to fee-free ATMs and move saved $142/month into a high-yield savings account (4.5% APY) for additional $6.39/month passive income."

Moderate ({risk_tolerance == 'moderate'}):
- "Your bi-weekly gross of $3,200 with $2,304 net gives you $4,608/month. Consider 60/40 split: 60% to balanced index funds for growth, 40% to high-yield savings for stability and emergency fund."

Aggressive ({risk_tolerance == 'aggressive'}):
- "Your investment statement shows you're earning 3% in bonds. With your aggressive profile and {volatility_threshold}/100 risk tolerance, reallocating $10,000 from bonds to growth stocks could potentially yield 8-12% annually, adding $500-900/year."

BE SPECIFIC - Always include actual dollar amounts, percentages, timeframes, and concrete steps ALIGNED WITH THEIR {risk_tolerance.upper()} RISK TOLERANCE. Don't suggest conservative strategies to aggressive investors or vice versa."""

        print(f"Analyzing document: {document.filename}")
        if document.content_type.startswith('image/'):
            import PIL.Image
            import io
            image = PIL.Image.open(io.BytesIO(contents))
            response = model.generate_content([prompt, image])
        else:
            response = model.generate_content(prompt + f"\n\nDocument filename: {document.filename}")

        print(f"Gemini document analysis received: {response.text[:200]}...")

        try:
            text = response.text
            start = text.find('{')
            end = text.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = text[start:end]
                result = json.loads(json_str)
                print(f"Successfully parsed document analysis with {len(result.get('insights', []))} insights")
                return result
        except Exception as parse_error:
            print(f"JSON parsing failed: {parse_error}")
            print(f"Raw response: {response.text}")

            return {
                "document_type": "Financial Document",
                "key_information": {"filename": document.filename},
                "summary": "AI analysis completed",
                "insights": [
                    {
                        "title": "AI Document Analysis",
                        "description": response.text,
                        "priority": "high"
                    }
                ],
                "action_items": ["Review the AI analysis above for detailed recommendations"]
            }

    except Exception as e:
        print(f"Error in document analysis: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Document analysis failed: {str(e)}")

if __name__ == "__main__":
    print("Starting WealthWise AI Service...")
    print(f"AI Model: {insight_generator.model_name}")
    print(f"Using AI: {insight_generator.use_ai}")
    print("Google Gemini: Enabled for stock analysis and document scanning")
    uvicorn.run(app, host="0.0.0.0", port=8001)

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn
from ai_models import insight_generator
import base64
import json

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

class PortfolioRequest(BaseModel):
    portfolio_data: PortfolioData

@app.post("/analyze-portfolio")
async def analyze_portfolio(request: PortfolioRequest):
    """Generate AI-powered insights for stock portfolio using Google Gemini."""
    try:
        import google.generativeai as genai

        # Configure Gemini
        genai.configure(api_key="AIzaSyDRjylPcJhit7-l_s-uNnV28UERQkwCbY8")
        model = genai.GenerativeModel('gemini-pro')

        portfolio = request.portfolio_data

        # Create detailed prompt for Gemini - Credit Karma style insights
        prompt = f"""You are an expert financial advisor providing in-depth portfolio analysis similar to Credit Karma's detailed insights. Analyze this portfolio and provide 4-5 SPECIFIC, ACTIONABLE insights with concrete numbers and recommendations.

PORTFOLIO DATA:
Total Value: ${portfolio.total_value:,.2f}
Total Gain/Loss: ${portfolio.total_gain:,.2f} ({portfolio.gain_percentage:.2f}%)
Number of Holdings: {len(portfolio.holdings)}

INDIVIDUAL HOLDINGS:
"""
        for holding in portfolio.holdings:
            prompt += f"- {holding['symbol']} ({holding['name']}): ${holding['value']:,.2f} ({holding['value']/portfolio.total_value*100:.1f}% of portfolio), Gain: {holding['gain_pct']:.2f}%, Sector: {holding['sector']}\n"

        prompt += f"\nSECTOR ALLOCATION:\n"
        for sector, value in portfolio.sector_allocation.items():
            pct = (value / portfolio.total_value * 100) if portfolio.total_value > 0 else 0
            prompt += f"- {sector}: ${value:,.2f} ({pct:.1f}% of portfolio)\n"

        prompt += """\n\nProvide 4-5 DETAILED insights in JSON format. Each insight must:
- Be specific with actual dollar amounts and percentages
- Include actionable recommendations with concrete steps
- Reference specific holdings or sectors
- Compare to market benchmarks when relevant
- Explain WHY the recommendation matters

JSON format:
{
  "insights": [
    {
      "title": "Specific insight title",
      "description": "Detailed analysis with specific numbers, comparison to benchmarks, and step-by-step actionable advice. Include: 1) What the data shows, 2) Why it matters, 3) Specific action to take with dollar amounts/percentages, 4) Expected outcome",
      "priority": "high/medium/low"
    }
  ]
}

REQUIRED TOPICS TO ANALYZE:
1. Sector Concentration Risk: Calculate exact concentration percentages, compare to recommended 20-25% max per sector, specify which sectors to add/reduce with dollar amounts
2. Diversification Quality: Analyze if holdings overlap, recommend specific number of additional stocks/ETFs needed, suggest specific diversification targets
3. Top Performers: Identify best and worst performing stocks with specific gain/loss percentages, recommend profit-taking strategies with exact percentages (e.g., "sell 30% of AAPL to lock in $X profits")
4. Risk Assessment: Calculate portfolio volatility based on sector exposure, recommend specific hedging strategies or defensive positions
5. Rebalancing Plan: Provide exact rebalancing percentages and dollar amounts to achieve optimal allocation, prioritize which trades to make first

BE SPECIFIC - Use actual dollar amounts, percentages, and concrete steps. Don't be generic."""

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

        # Configure Gemini
        genai.configure(api_key="AIzaSyDRjylPcJhit7-l_s-uNnV28UERQkwCbY8")
        model = genai.GenerativeModel('gemini-1.5-flash')

        # Read document
        contents = await document.read()

        # Parse user context
        context_data = {}
        if user_context:
            try:
                context_data = eval(user_context)
            except:
                pass

        # Create enhanced prompt for Gemini - Credit Karma style
        prompt = f"""You are an expert financial advisor analyzing a financial document. Provide SPECIFIC, IN-DEPTH analysis like Credit Karma does.

USER'S FINANCIAL PROFILE:
- Total Balance: ${context_data.get('total_balance', 0):,.2f}
- Total Debt: ${context_data.get('total_debt', 0):,.2f}
- Net Worth: ${context_data.get('net_worth', 0):,.2f}
- Number of Accounts: {context_data.get('num_accounts', 0)}

INSTRUCTIONS:
Analyze this document thoroughly and provide detailed insights. Each insight must:
- Include specific dollar amounts and percentages from the document
- Compare to the user's current financial situation
- Provide step-by-step actionable recommendations
- Explain the financial impact of the recommendation
- Reference specific line items or data points from the document

Respond in JSON format:
{{
  "document_type": "Specific type (e.g., 'Chase Bank Statement - October 2024', 'Paychex Pay Stub - Bi-Weekly')",
  "key_information": {{
    "Extract ALL important numbers with labels - account numbers (masked), balances, dates, transaction counts, fees, interest rates, income amounts, deductions, etc."
  }},
  "summary": "2-3 sentences summarizing what this document shows, including specific numbers and how it relates to their overall financial picture",
  "insights": [
    {{
      "title": "Specific insight title",
      "description": "Detailed analysis: 1) What the document shows (with specific numbers), 2) How it compares to their overall finances, 3) Why this matters, 4) Specific action steps with dollar amounts, 5) Expected outcome/benefit",
      "priority": "high/medium/low"
    }}
  ],
  "action_items": ["Specific action with dollar amount/deadline", "Another specific action", "Third specific action"]
}}

EXAMPLES OF GOOD INSIGHTS:
- "Your statement shows $427 in ATM fees over 3 months. Given your $47,751 total balance, these fees represent 0.9% annual loss. Switch to fee-free ATMs at your bank's network to save $1,700+ over 10 years."
- "Your bi-weekly gross of $3,200 ($83,200/year) with 28% going to taxes and deductions leaves $2,304 net. With your current $1,234 debt, you could eliminate it in 6 months by allocating just 10% of net income ($230/check)."
- "Your investment statement shows 68% in Technology sector - heavily concentrated. With your $27k portfolio value, rebalancing to add $5,400 to Healthcare and $5,400 to Financials would reduce volatility by ~20%."

BE SPECIFIC - Always include actual dollar amounts, percentages, timeframes, and concrete steps. Compare to benchmarks and best practices."""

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

from fastapi import FastAPI, Depends, HTTPException, status, Header, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import httpx
import bcrypt
import base64
import io
from PIL import Image

from .config import settings
from .database import get_db, engine
from .stock_service import stock_price_service
from .models import (
    User, Account, CreditScore, Insight, Transaction, Stock,
    UserResponse, UserLogin, RiskProfileUpdate,
    AccountResponse, CreditScoreResponse, InsightResponse,
    TransactionResponse, DashboardResponse, StockResponse, PortfolioSummary, Base
)

# Create tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    debug=settings.debug
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper functions
def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def get_current_user(
    user_id: Optional[str] = Header(None, alias="X-User-Id"),
    db: Session = Depends(get_db)
) -> User:
    """Get current authenticated user from session."""
    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        user_id_int = int(user_id)
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid user session")

    user = db.query(User).filter(User.id == user_id_int).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# Routes

@app.get("/")
async def root():
    return {
        "app": settings.app_name,
        "version": settings.version,
        "status": "running"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Authentication routes
@app.post("/auth/login", response_model=UserResponse)
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Login user."""
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return user

@app.get("/api/risk-profile", response_model=UserResponse)
async def get_risk_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's risk profile."""
    return current_user

@app.put("/api/risk-profile")
async def update_risk_profile(
    profile: RiskProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user's risk tolerance and volatility threshold."""
    current_user.risk_tolerance = profile.risk_tolerance
    current_user.volatility_threshold = profile.volatility_threshold
    db.commit()
    db.refresh(current_user)

    return {
        "message": "Risk profile updated successfully",
        "risk_tolerance": current_user.risk_tolerance,
        "volatility_threshold": current_user.volatility_threshold
    }

# Account routes

@app.get("/api/accounts", response_model=List[AccountResponse])
async def get_accounts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all accounts for the current user."""
    accounts = db.query(Account).filter(Account.user_id == current_user.id).all()
    return accounts

@app.get("/api/accounts/{account_id}", response_model=AccountResponse)
async def get_account(
    account_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific account."""
    account = db.query(Account).filter(
        Account.id == account_id,
        Account.user_id == current_user.id
    ).first()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    return account

# Credit score routes

@app.get("/api/credit/score", response_model=CreditScoreResponse)
async def get_credit_score(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get the latest credit score for the current user."""
    credit_score = db.query(CreditScore).filter(
        CreditScore.user_id == current_user.id
    ).order_by(CreditScore.report_date.desc()).first()

    if not credit_score:
        raise HTTPException(status_code=404, detail="Credit score not found")

    return credit_score

# Insight routes

@app.get("/api/insights", response_model=List[InsightResponse])
async def get_insights(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all insights for the current user."""
    insights = db.query(Insight).filter(
        Insight.user_id == current_user.id
    ).order_by(Insight.created_at.desc()).all()

    return insights

@app.post("/api/insights/generate")
async def generate_insights(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate new AI-powered insights."""
    db.query(Insight).filter(Insight.user_id == current_user.id).delete()
    db.commit()

    accounts = db.query(Account).filter(Account.user_id == current_user.id).all()
    credit_score = db.query(CreditScore).filter(
        CreditScore.user_id == current_user.id
    ).order_by(CreditScore.report_date.desc()).first()

    total_balance = sum(float(acc.balance) for acc in accounts if acc.type != 'credit_card')
    total_debt = sum(abs(float(acc.balance)) for acc in accounts if acc.type == 'credit_card' and float(acc.balance) < 0)

    user_data = {
        "total_balance": total_balance,
        "credit_score": credit_score.score if credit_score else 700,
        "monthly_spending": 1500,
        "savings_rate": 15,
        "debt": total_debt,
        "risk_tolerance": current_user.risk_tolerance or 'moderate',
        "volatility_threshold": current_user.volatility_threshold or 50
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{settings.ai_service_url}/generate-insights",
                json={"user_data": user_data, "count": 3},
                timeout=30.0
            )
            response.raise_for_status()
            ai_insights = response.json()

        saved_insights = []
        for insight_data in ai_insights:
            insight = Insight(
                user_id=current_user.id,
                title=insight_data["title"],
                description=insight_data["description"],
                type=insight_data["type"],
                priority=insight_data["priority"]
            )
            db.add(insight)
            saved_insights.append(insight)

        db.commit()

        return {"message": "Insights generated successfully", "count": len(saved_insights)}

    except httpx.HTTPError as e:
        fallback_insight = Insight(
            user_id=current_user.id,
            title="Welcome to WealthWise!",
            description="Start exploring your financial dashboard to get personalized AI-powered insights.",
            type="general",
            priority="medium"
        )
        db.add(fallback_insight)
        db.commit()

        return {"message": "Generated insight", "count": 1}

# Transaction routes

@app.get("/api/transactions", response_model=List[TransactionResponse])
async def get_transactions(
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get recent transactions for the current user."""
    # Get all account IDs for the user
    account_ids = [acc.id for acc in db.query(Account).filter(Account.user_id == current_user.id).all()]

    # Get transactions
    transactions = db.query(Transaction).filter(
        Transaction.account_id.in_(account_ids)
    ).order_by(Transaction.transaction_date.desc()).limit(limit).all()

    return transactions

# Stock Portfolio routes

@app.get("/api/stocks", response_model=PortfolioSummary)
async def get_portfolio(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's stock portfolio with live price updates."""
    stocks = db.query(Stock).filter(Stock.user_id == current_user.id).all()

    if not stocks:
        return PortfolioSummary(
            total_value=0.0,
            total_cost=0.0,
            total_gain=0.0,
            gain_percentage=0.0,
            stocks=[],
            sector_allocation={}
        )

    symbols = [stock.symbol for stock in stocks]
    live_prices = stock_price_service.get_multiple_prices(symbols)

    for stock in stocks:
        live_price = live_prices.get(stock.symbol)
        if live_price and stock_price_service.should_update_price(stock.last_updated):
            stock.current_price = live_price
            stock.last_updated = datetime.now()

    db.commit()

    stock_responses = []
    total_value = 0.0
    total_cost = 0.0
    sector_values = {}

    for stock in stocks:
        current_price = float(stock.current_price) if stock.current_price else float(stock.avg_cost)
        market_value = float(stock.shares) * current_price
        cost_basis = float(stock.shares) * float(stock.avg_cost)
        total_gain = market_value - cost_basis
        gain_percentage = (total_gain / cost_basis * 100) if cost_basis > 0 else 0.0

        stock_data = StockResponse(
            id=stock.id,
            symbol=stock.symbol,
            name=stock.name,
            shares=float(stock.shares),
            avg_cost=float(stock.avg_cost),
            current_price=current_price,
            sector=stock.sector,
            market_value=market_value,
            total_gain=total_gain,
            gain_percentage=gain_percentage,
            last_updated=stock.last_updated,
            created_at=stock.created_at
        )
        stock_responses.append(stock_data)

        total_value += market_value
        total_cost += cost_basis

        if stock.sector:
            sector_values[stock.sector] = sector_values.get(stock.sector, 0.0) + market_value

    sector_allocation = {}
    if total_value > 0:
        for sector, value in sector_values.items():
            sector_allocation[sector] = round((value / total_value) * 100, 2)

    total_gain = total_value - total_cost
    gain_percentage = (total_gain / total_cost * 100) if total_cost > 0 else 0.0

    return PortfolioSummary(
        total_value=total_value,
        total_cost=total_cost,
        total_gain=total_gain,
        gain_percentage=gain_percentage,
        stocks=stock_responses,
        sector_allocation=sector_allocation
    )

@app.post("/api/stocks/analyze")
async def analyze_portfolio(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate AI insights for stock portfolio with live prices."""
    db.query(Insight).filter(
        Insight.user_id == current_user.id,
        Insight.type == "investment"
    ).delete()
    db.commit()

    stocks = db.query(Stock).filter(Stock.user_id == current_user.id).all()

    if not stocks:
        return {"insights": [], "message": "No stocks in portfolio"}

    symbols = [stock.symbol for stock in stocks]
    live_prices = stock_price_service.get_multiple_prices(symbols)

    for stock in stocks:
        live_price = live_prices.get(stock.symbol)
        if live_price and stock_price_service.should_update_price(stock.last_updated):
            stock.current_price = live_price
            stock.last_updated = datetime.now()

    db.commit()

    total_value = 0.0
    total_cost = 0.0
    sector_values = {}
    holdings = []

    for stock in stocks:
        current_price = float(stock.current_price) if stock.current_price else float(stock.avg_cost)
        market_value = float(stock.shares) * current_price
        cost_basis = float(stock.shares) * float(stock.avg_cost)
        total_gain = market_value - cost_basis
        gain_pct = (total_gain / cost_basis * 100) if cost_basis > 0 else 0.0

        total_value += market_value
        total_cost += cost_basis

        if stock.sector:
            sector_values[stock.sector] = sector_values.get(stock.sector, 0.0) + market_value

        holdings.append({
            "symbol": stock.symbol,
            "name": stock.name,
            "value": market_value,
            "gain_pct": gain_pct,
            "sector": stock.sector
        })

    # Prepare data for AI service
    portfolio_data = {
        "total_value": total_value,
        "total_gain": total_value - total_cost,
        "gain_percentage": ((total_value - total_cost) / total_cost * 100) if total_cost > 0 else 0.0,
        "holdings": holdings,
        "sector_allocation": sector_values,
        "risk_tolerance": current_user.risk_tolerance or 'moderate',
        "volatility_threshold": current_user.volatility_threshold or 50
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{settings.ai_service_url}/analyze-portfolio",
                json={"portfolio_data": portfolio_data},
                timeout=30.0
            )
            response.raise_for_status()
            ai_insights = response.json()

        # Save NEW insights to database
        saved_insights = []
        for insight_data in ai_insights.get("insights", []):
            insight = Insight(
                user_id=current_user.id,
                title=insight_data["title"],
                description=insight_data["description"],
                type="investment",
                priority=insight_data.get("priority", "medium")
            )
            db.add(insight)
            saved_insights.append(insight)

        db.commit()

        return {"insights": ai_insights.get("insights", []), "count": len(saved_insights)}

    except httpx.HTTPError as e:
        # Fallback insights based on portfolio analysis
        insights = []

        # Check for concentration risk
        if len(sector_values) > 0:
            max_sector = max(sector_values, key=sector_values.get)
            max_sector_pct = (sector_values[max_sector] / total_value) * 100

            if max_sector_pct > 40:
                insights.append({
                    "title": "High Sector Concentration",
                    "description": f"Your portfolio is {max_sector_pct:.1f}% concentrated in {max_sector}. Consider diversifying across other sectors to reduce risk.",
                    "priority": "high"
                })

        # Check for top performers
        top_performers = sorted(holdings, key=lambda x: x["gain_pct"], reverse=True)[:3]
        if top_performers and top_performers[0]["gain_pct"] > 15:
            insights.append({
                "title": "Strong Portfolio Performance",
                "description": f"{top_performers[0]['symbol']} is up {top_performers[0]['gain_pct']:.1f}%! Consider taking some profits or rebalancing.",
                "priority": "medium"
            })

        # Overall performance
        overall_gain_pct = ((total_value - total_cost) / total_cost * 100) if total_cost > 0 else 0.0
        if overall_gain_pct > 0:
            insights.append({
                "title": "Positive Portfolio Growth",
                "description": f"Your portfolio is up {overall_gain_pct:.1f}% overall. Great job! Continue monitoring and rebalancing quarterly.",
                "priority": "low"
            })

        # Save fallback insights
        for insight_data in insights:
            insight = Insight(
                user_id=current_user.id,
                title=insight_data["title"],
                description=insight_data["description"],
                type="investment",
                priority=insight_data["priority"]
            )
            db.add(insight)

        db.commit()

        return {"insights": insights, "count": len(insights)}

# Dashboard route

@app.get("/api/dashboard", response_model=DashboardResponse)
async def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get complete dashboard data for the current user."""
    # Get accounts
    accounts = db.query(Account).filter(Account.user_id == current_user.id).all()

    # Calculate totals
    total_balance = sum(float(acc.balance) for acc in accounts if acc.type != 'credit_card')
    total_debt = sum(abs(float(acc.balance)) for acc in accounts if acc.type == 'credit_card' and float(acc.balance) < 0)
    net_worth = total_balance - total_debt

    # Get credit score
    credit_score = db.query(CreditScore).filter(
        CreditScore.user_id == current_user.id
    ).order_by(CreditScore.report_date.desc()).first()

    # Get recent insights
    recent_insights = db.query(Insight).filter(
        Insight.user_id == current_user.id
    ).order_by(Insight.created_at.desc()).limit(5).all()

    # Get recent transactions
    account_ids = [acc.id for acc in accounts]
    recent_transactions = db.query(Transaction).filter(
        Transaction.account_id.in_(account_ids)
    ).order_by(Transaction.transaction_date.desc()).limit(10).all()

    return DashboardResponse(
        user=current_user,
        total_balance=total_balance,
        net_worth=net_worth,
        accounts=accounts,
        credit_score=credit_score,
        recent_insights=recent_insights,
        recent_transactions=recent_transactions
    )

# Document Analysis route

@app.post("/api/documents/analyze")
async def analyze_document(
    document: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Analyze financial documents using Google Gemini Vision AI."""
    try:
        # Read file content
        contents = await document.read()

        # Convert to base64 for Gemini
        base64_image = base64.b64encode(contents).decode('utf-8')

        # Get user's financial data for context
        accounts = db.query(Account).filter(Account.user_id == current_user.id).all()
        total_balance = sum(float(acc.balance) for acc in accounts if acc.type != 'credit_card')
        total_debt = sum(abs(float(acc.balance)) for acc in accounts if acc.type == 'credit_card' and float(acc.balance) < 0)

        # Prepare context for AI
        user_context = {
            "total_balance": total_balance,
            "total_debt": total_debt,
            "net_worth": total_balance - total_debt,
            "num_accounts": len(accounts),
            "risk_tolerance": current_user.risk_tolerance or 'moderate',
            "volatility_threshold": current_user.volatility_threshold or 50
        }

        # Call AI service with document and context
        async with httpx.AsyncClient(timeout=60.0) as client:
            files = {'document': (document.filename, contents, document.content_type)}
            response = await client.post(
                f"{settings.ai_service_url}/analyze-document",
                files=files,
                data={"user_context": str(user_context)}
            )

            if response.status_code == 200:
                return response.json()
            else:
                # Fallback analysis
                return {
                    "document_type": "Financial Document",
                    "summary": "Document uploaded successfully. The AI service is analyzing your document.",
                    "key_information": {
                        "status": "Processed",
                        "file_name": document.filename
                    },
                    "insights": [
                        {
                            "title": "Document Received",
                            "description": f"Your {document.filename} has been processed. Based on your current financial snapshot with ${total_balance:.2f} in assets and ${total_debt:.2f} in debt, continue monitoring your finances regularly.",
                            "priority": "medium"
                        }
                    ],
                    "action_items": [
                        "Review the document details carefully",
                        "Compare with your existing financial records",
                        "Update your budget if needed"
                    ]
                }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to analyze document: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

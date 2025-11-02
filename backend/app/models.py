from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Date, ForeignKey, JSON, DECIMAL, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime, date
from pydantic import BaseModel, EmailStr, field_serializer, ConfigDict
from typing import Optional, List, Union
from .database import Base

# SQLAlchemy Models (Database)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String)
    risk_tolerance = Column(String, default='moderate')
    volatility_threshold = Column(Integer, default=50)
    created_at = Column(DateTime, default=func.now())

    # Relationships
    accounts = relationship("Account", back_populates="user", cascade="all, delete-orphan")
    credit_scores = relationship("CreditScore", back_populates="user", cascade="all, delete-orphan")
    insights = relationship("Insight", back_populates="user", cascade="all, delete-orphan")

class Account(Base):
    __tablename__ = "accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # checking, savings, credit_card, investment
    balance = Column(DECIMAL(12, 2), nullable=False)
    account_number = Column(String)
    institution = Column(String)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="accounts")
    transactions = relationship("Transaction", back_populates="account", cascade="all, delete-orphan")

class CreditScore(Base):
    __tablename__ = "credit_scores"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    score = Column(Integer, nullable=False)
    report_date = Column(Date, nullable=False)
    factors = Column(JSON)
    created_at = Column(DateTime, default=func.now())

    # Relationships
    user = relationship("User", back_populates="credit_scores")

class Insight(Base):
    __tablename__ = "insights"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    type = Column(String, nullable=False)
    priority = Column(String, default="medium")
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())

    # Relationships
    user = relationship("User", back_populates="insights")

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False)
    amount = Column(DECIMAL(12, 2), nullable=False)
    description = Column(String)
    category = Column(String)
    transaction_date = Column(Date, nullable=False)
    created_at = Column(DateTime, default=func.now())

    # Relationships
    account = relationship("Account", back_populates="transactions")

class Stock(Base):
    __tablename__ = "stocks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    symbol = Column(String(10), nullable=False)
    name = Column(String(255), nullable=False)
    shares = Column(DECIMAL(12, 4), nullable=False)
    avg_cost = Column(DECIMAL(12, 2), nullable=False)
    current_price = Column(DECIMAL(12, 2))
    sector = Column(String(100))
    last_updated = Column(DateTime, default=func.now())
    created_at = Column(DateTime, default=func.now())

    # Relationships
    user = relationship("User")

# Pydantic Models (API)

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: Optional[str]
    risk_tolerance: Optional[str] = 'moderate'
    volatility_threshold: Optional[int] = 50
    created_at: datetime

    class Config:
        from_attributes = True

class RiskProfileUpdate(BaseModel):
    risk_tolerance: str
    volatility_threshold: int

class Token(BaseModel):
    access_token: str
    token_type: str

class AccountResponse(BaseModel):
    id: int
    name: str
    type: str
    balance: float
    account_number: Optional[str]
    institution: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class CreditScoreResponse(BaseModel):
    id: int
    score: int
    report_date: Union[str, date]
    factors: Optional[dict]
    created_at: datetime

    @field_serializer('report_date')
    def serialize_date(self, dt: Union[str, date], _info):
        if isinstance(dt, date):
            return dt.isoformat()
        return dt

    class Config:
        from_attributes = True

class InsightResponse(BaseModel):
    id: int
    title: str
    description: str
    type: str
    priority: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class TransactionResponse(BaseModel):
    id: int
    amount: float
    description: Optional[str]
    category: Optional[str]
    transaction_date: Union[str, date]
    created_at: datetime

    @field_serializer('transaction_date')
    def serialize_date(self, dt: Union[str, date], _info):
        if isinstance(dt, date):
            return dt.isoformat()
        return dt

    class Config:
        from_attributes = True

class StockResponse(BaseModel):
    id: int
    symbol: str
    name: str
    shares: float
    avg_cost: float
    current_price: Optional[float]
    sector: Optional[str]
    market_value: float = 0.0
    total_gain: float = 0.0
    gain_percentage: float = 0.0
    last_updated: datetime
    created_at: datetime

    class Config:
        from_attributes = True

class PortfolioSummary(BaseModel):
    total_value: float
    total_cost: float
    total_gain: float
    gain_percentage: float
    stocks: List[StockResponse]
    sector_allocation: dict

class DashboardResponse(BaseModel):
    user: UserResponse
    total_balance: float
    net_worth: float
    accounts: List[AccountResponse]
    credit_score: Optional[CreditScoreResponse]
    recent_insights: List[InsightResponse]
    recent_transactions: List[TransactionResponse]

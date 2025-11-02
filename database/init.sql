-- WealthWise Database Schema

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    risk_tolerance VARCHAR(20) DEFAULT 'moderate',
    volatility_threshold INTEGER DEFAULT 50,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS accounts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- checking, savings, credit_card, investment
    balance DECIMAL(12, 2) NOT NULL,
    account_number VARCHAR(50),
    institution VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS credit_scores (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    score INTEGER NOT NULL CHECK (score >= 300 AND score <= 850),
    report_date DATE NOT NULL,
    factors JSONB, -- {utilization: 30, payment_history: 100, inquiries: 2}
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS insights (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- savings, credit, investment, spending
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL,
    description VARCHAR(255),
    category VARCHAR(50),
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stocks (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(10) NOT NULL,
    name VARCHAR(255) NOT NULL,
    shares DECIMAL(12, 4) NOT NULL,
    avg_cost DECIMAL(12, 2) NOT NULL,
    current_price DECIMAL(12, 2),
    sector VARCHAR(100),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_credit_scores_user_id ON credit_scores(user_id);
CREATE INDEX idx_insights_user_id ON insights(user_id);
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_stocks_user_id ON stocks(user_id);

-- Insert demo user (password: demo123)
INSERT INTO users (email, password_hash, full_name)
VALUES ('demo@wealthwise.com', '$2b$12$a7lXIOBI66Z/aP8VNScdbujiKCAx8K168ZpPWNa4yBieSsO2mvW5W', 'Demo User')
ON CONFLICT (email) DO NOTHING;

-- Insert demo accounts
INSERT INTO accounts (user_id, name, type, balance, account_number, institution)
SELECT 1, 'Main Checking', 'checking', 4250.75, '****1234', 'Chase Bank'
WHERE NOT EXISTS (SELECT 1 FROM accounts WHERE user_id = 1 LIMIT 1);

INSERT INTO accounts (user_id, name, type, balance, account_number, institution)
SELECT 1, 'High Yield Savings', 'savings', 15000.00, '****5678', 'Ally Bank'
WHERE NOT EXISTS (SELECT 1 FROM accounts WHERE user_id = 1 AND name = 'High Yield Savings');

INSERT INTO accounts (user_id, name, type, balance, account_number, institution)
SELECT 1, 'Credit Card', 'credit_card', -1234.50, '****9012', 'American Express'
WHERE NOT EXISTS (SELECT 1 FROM accounts WHERE user_id = 1 AND name = 'Credit Card');

INSERT INTO accounts (user_id, name, type, balance, account_number, institution)
SELECT 1, 'Investment Account', 'investment', 28500.25, '****3456', 'Vanguard'
WHERE NOT EXISTS (SELECT 1 FROM accounts WHERE user_id = 1 AND name = 'Investment Account');

-- Insert demo credit score
INSERT INTO credit_scores (user_id, score, report_date, factors)
SELECT 1, 742, CURRENT_DATE,
'{"utilization": 28, "payment_history": 98, "inquiries": 2, "age_of_credit": 7}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM credit_scores WHERE user_id = 1);

-- Insert demo transactions
INSERT INTO transactions (account_id, amount, description, category, transaction_date)
SELECT 1, -45.23, 'Grocery Store', 'groceries', CURRENT_DATE - INTERVAL '1 day'
WHERE NOT EXISTS (SELECT 1 FROM transactions WHERE account_id = 1 LIMIT 1);

INSERT INTO transactions (account_id, amount, description, category, transaction_date)
SELECT 1, -12.99, 'Netflix Subscription', 'entertainment', CURRENT_DATE - INTERVAL '2 days'
WHERE NOT EXISTS (SELECT 1 FROM transactions WHERE account_id = 1 AND description = 'Netflix Subscription');

INSERT INTO transactions (account_id, amount, description, category, transaction_date)
SELECT 1, 2500.00, 'Paycheck Deposit', 'income', CURRENT_DATE - INTERVAL '3 days'
WHERE NOT EXISTS (SELECT 1 FROM transactions WHERE account_id = 1 AND description = 'Paycheck Deposit');

INSERT INTO transactions (account_id, amount, description, category, transaction_date)
SELECT 2, 500.00, 'Transfer from Checking', 'transfer', CURRENT_DATE - INTERVAL '5 days'
WHERE NOT EXISTS (SELECT 1 FROM transactions WHERE account_id = 2 AND description = 'Transfer from Checking');

-- Insert demo stock portfolio
INSERT INTO stocks (user_id, symbol, name, shares, avg_cost, current_price, sector)
SELECT 1, 'AAPL', 'Apple Inc.', 25.0, 150.00, 178.50, 'Technology'
WHERE NOT EXISTS (SELECT 1 FROM stocks WHERE user_id = 1 AND symbol = 'AAPL');

INSERT INTO stocks (user_id, symbol, name, shares, avg_cost, current_price, sector)
SELECT 1, 'MSFT', 'Microsoft Corporation', 15.0, 280.00, 335.20, 'Technology'
WHERE NOT EXISTS (SELECT 1 FROM stocks WHERE user_id = 1 AND symbol = 'MSFT');

INSERT INTO stocks (user_id, symbol, name, shares, avg_cost, current_price, sector)
SELECT 1, 'GOOGL', 'Alphabet Inc.', 20.0, 120.00, 142.30, 'Technology'
WHERE NOT EXISTS (SELECT 1 FROM stocks WHERE user_id = 1 AND symbol = 'GOOGL');

INSERT INTO stocks (user_id, symbol, name, shares, avg_cost, current_price, sector)
SELECT 1, 'AMZN', 'Amazon.com Inc.', 10.0, 130.00, 155.80, 'Consumer Cyclical'
WHERE NOT EXISTS (SELECT 1 FROM stocks WHERE user_id = 1 AND symbol = 'AMZN');

INSERT INTO stocks (user_id, symbol, name, shares, avg_cost, current_price, sector)
SELECT 1, 'TSLA', 'Tesla Inc.', 8.0, 200.00, 242.50, 'Automotive'
WHERE NOT EXISTS (SELECT 1 FROM stocks WHERE user_id = 1 AND symbol = 'TSLA');

INSERT INTO stocks (user_id, symbol, name, shares, avg_cost, current_price, sector)
SELECT 1, 'NVDA', 'NVIDIA Corporation', 12.0, 400.00, 485.60, 'Technology'
WHERE NOT EXISTS (SELECT 1 FROM stocks WHERE user_id = 1 AND symbol = 'NVDA');

INSERT INTO stocks (user_id, symbol, name, shares, avg_cost, current_price, sector)
SELECT 1, 'JPM', 'JPMorgan Chase & Co.', 18.0, 145.00, 152.30, 'Financial Services'
WHERE NOT EXISTS (SELECT 1 FROM stocks WHERE user_id = 1 AND symbol = 'JPM');

INSERT INTO stocks (user_id, symbol, name, shares, avg_cost, current_price, sector)
SELECT 1, 'V', 'Visa Inc.', 14.0, 220.00, 248.90, 'Financial Services'
WHERE NOT EXISTS (SELECT 1 FROM stocks WHERE user_id = 1 AND symbol = 'V');

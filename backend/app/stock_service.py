import yfinance as yf
from typing import Dict, Optional, List
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class StockPriceService:
    """Service for fetching live stock prices using Yahoo Finance."""

    def __init__(self):
        self.cache_duration = timedelta(minutes=5)

    def get_stock_price(self, symbol: str) -> Optional[float]:
        """Fetch current price for a single stock symbol."""
        try:
            ticker = yf.Ticker(symbol)
            data = ticker.history(period="1d", interval="1m")

            if data.empty:
                logger.warning(f"No price data available for {symbol}")
                return None

            current_price = float(data['Close'].iloc[-1])
            return round(current_price, 2)

        except Exception as e:
            logger.error(f"Error fetching price for {symbol}: {e}")
            return None

    def get_multiple_prices(self, symbols: List[str]) -> Dict[str, Optional[float]]:
        """Fetch current prices for multiple stock symbols efficiently."""
        prices = {}

        if not symbols:
            return prices

        try:
            symbols_str = " ".join(symbols)
            tickers = yf.Tickers(symbols_str)

            for symbol in symbols:
                try:
                    ticker = tickers.tickers[symbol]
                    data = ticker.history(period="1d", interval="1m")

                    if not data.empty:
                        current_price = float(data['Close'].iloc[-1])
                        prices[symbol] = round(current_price, 2)
                    else:
                        logger.warning(f"No price data for {symbol}")
                        prices[symbol] = None

                except Exception as e:
                    logger.error(f"Error fetching price for {symbol}: {e}")
                    prices[symbol] = None

        except Exception as e:
            logger.error(f"Error fetching multiple prices: {e}")
            for symbol in symbols:
                prices[symbol] = None

        return prices

    def get_stock_info(self, symbol: str) -> Dict:
        """Fetch detailed stock information including sector and company name."""
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info

            return {
                "symbol": symbol,
                "name": info.get("longName", info.get("shortName", symbol)),
                "sector": info.get("sector", "Unknown"),
                "current_price": self.get_stock_price(symbol),
                "currency": info.get("currency", "USD")
            }

        except Exception as e:
            logger.error(f"Error fetching info for {symbol}: {e}")
            return {
                "symbol": symbol,
                "name": symbol,
                "sector": "Unknown",
                "current_price": None,
                "currency": "USD"
            }

    def should_update_price(self, last_updated: Optional[datetime]) -> bool:
        """Check if price should be updated based on cache duration."""
        if not last_updated:
            return True

        time_since_update = datetime.now() - last_updated
        return time_since_update > self.cache_duration

stock_price_service = StockPriceService()

# Financial Dashboard for Stock Market Analysis

This document provides comprehensive guidance for building a **professional stock market dashboard** using TradingView Scanner API data. It includes real examples, field explanations, and implementation details for AI-powered financial analysis.

---

## 1. API Endpoint & Integration

* **Endpoint:** `https://scanner.tradingview.com/global/scan`
* **Method:** `POST`
* **Headers:**
  * `Content-Type: application/json`
  * `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36`

### Real API Request Example (Apple Inc.):

```json
{
  "columns": [
    "name", "exchange", "close", "volume", "change", "Perf.W", "Perf.1M", "Perf.6M", "Perf.YTD", "Perf.Y",
    "price_52_week_high", "price_52_week_low", "market_cap_basic",
    "RSI", "EMA20", "EMA50", "SMA200", "MACD.macd", "MACD.signal",
    "fundamental.pe_ratio", "fundamental.eps", "fundamental.dividend_yield",
    "beta_1_year", "volatility", "sector", "industry"
  ],
  "range": [0, 1],
  "symbols": { "tickers": ["NASDAQ:AAPL"] }
}
```

### Real API Response Structure:

```json
{
  "totalCount": 1,
  "data": [
    {
      "s": "NASDAQ:AAPL",
      "d": [
        "AAPL", "NASDAQ", 193.42, 45892341, 2.31,
        2.14, 8.92, 18.43, 25.67, 31.24,
        199.62, 164.08, 2950000000000,
        58.34, 191.45, 188.23, 181.76, 1.23, 0.87,
        28.45, 6.81, 0.0044,
        1.24, 0.285, "Technology", "Consumer Electronics"
      ]
    }
  ]
}
```

---

## 2. Data Field Reference Guide

### Core Stock Information
| Field | API Column | Example Value | Description |
|-------|------------|---------------|-------------|
| Symbol | (from 's') | "NASDAQ:AAPL" | Stock identifier with exchange |
| Name | "name" | "AAPL" | Stock ticker symbol |
| Exchange | "exchange" | "NASDAQ" | Trading exchange |
| Current Price | "close" | 193.42 | Latest closing price ($) |
| Daily Change | "change" | 2.31 | Price change from previous close ($) |
| Volume | "volume" | 45,892,341 | Daily trading volume (shares) |

### Performance Metrics
| Field | API Column | Example Value | Interpretation |
|-------|------------|---------------|----------------|
| 1 Week | "Perf.W" | 2.14 | +2.14% weekly return |
| 1 Month | "Perf.1M" | 8.92 | +8.92% monthly return |
| 6 Months | "Perf.6M" | 18.43 | +18.43% 6-month return |
| YTD | "Perf.YTD" | 25.67 | +25.67% year-to-date return |
| 1 Year | "Perf.Y" | 31.24 | +31.24% annual return |

### Technical Indicators
| Field | API Column | Example Value | Signal Interpretation |
|-------|------------|---------------|----------------------|
| RSI | "RSI" | 58.34 | Neutral (30-70 range) |
| EMA20 | "EMA20" | 191.45 | 20-day exponential moving average |
| EMA50 | "EMA50" | 188.23 | 50-day exponential moving average |
| SMA200 | "SMA200" | 181.76 | 200-day simple moving average |
| MACD | "MACD.macd" | 1.23 | MACD line value |
| MACD Signal | "MACD.signal" | 0.87 | MACD signal line |

**Technical Analysis Rules:**
- **RSI < 30**: Oversold (potential buy signal)
- **RSI > 70**: Overbought (potential sell signal)
- **Price > EMA20 > EMA50 > SMA200**: Strong bullish trend
- **MACD > Signal**: Bullish momentum

### Fundamental Data
| Field | API Column | Example Value | Valuation Assessment |
|-------|------------|---------------|---------------------|
| P/E Ratio | "fundamental.pe_ratio" | 28.45 | Fair (15-30 range) |
| EPS | "fundamental.eps" | 6.81 | Earnings per share ($) |
| Dividend Yield | "fundamental.dividend_yield" | 0.0044 | 0.44% annual yield |
| Market Cap | "market_cap_basic" | 2.95T | $2.95 trillion market cap |

**Valuation Guidelines:**
- **P/E < 15**: Potentially undervalued
- **P/E 15-30**: Fair valuation range
- **P/E > 30**: Potentially overvalued

### Risk Metrics
| Field | API Column | Example Value | Risk Assessment |
|-------|------------|---------------|-----------------|
| Beta | "beta_1_year" | 1.24 | 24% more volatile than market |
| Volatility | "volatility" | 0.285 | 28.5% annualized volatility |
| Sector | "sector" | "Technology" | Industry classification |
| 52W High | "price_52_week_high" | 199.62 | Resistance level |
| 52W Low | "price_52_week_low" | 164.08 | Support level |

---

## 3. Dashboard Layout Architecture

### A. Overview Panel (Top Row)
```typescript
interface OverviewMetrics {
  currentPrice: number;      // Real-time stock price
  dailyChange: number;       // $ change from previous close
  dailyChangePercent: string; // % change with color coding
  marketCap: string;         // Formatted market capitalization
  volume: string;            // Formatted daily volume
  peRatio: number | null;    // Price-to-earnings ratio
}
```

**Color Coding:**
- Green: Positive changes, oversold RSI, undervalued P/E
- Red: Negative changes, overbought RSI, overvalued P/E
- Gray: Neutral values

### B. Technical Analysis Panel
```typescript
interface TechnicalData {
  rsi: number;              // RSI indicator (0-100)
  rsiStatus: 'oversold' | 'neutral' | 'overbought';
  trendAnalysis: {
    trend: 'bullish' | 'bearish' | 'sideways';
    strength: 'weak' | 'moderate' | 'strong';
  };
  movingAverages: {
    ema20: number;
    ema50: number;
    sma200: number;
  };
}
```

### C. Performance Chart
- **Data Source**: Historical price data with volume overlay
- **Timeframes**: 1D, 1W, 1M, 3M, 6M, 1Y
- **Indicators**: Moving averages overlay, support/resistance levels

### D. Fundamental Analysis Cards
```typescript
interface FundamentalMetrics {
  valuation: {
    peRatio: number;
    pbRatio: number;
    evEbitda: number;
  };
  profitability: {
    eps: number;
    roe: number;    // Return on Equity
    roa: number;    // Return on Assets
  };
  financialHealth: {
    debtToEquity: number;
    currentRatio: number;
    dividendYield: number;
  };
}
```

---

## 4. AI Integration Protocol

### Frontend to AI Communication

```typescript
// CopilotKit readable data structure
useCopilotReadable({
  description: "Stock market dashboard data with technical and fundamental analysis",
  value: {
    stockOverview: {
      symbol: "NASDAQ:AAPL",
      name: "Apple Inc.",
      currentPrice: 193.42,
      dailyChange: 2.31,
      dailyChangePercent: "+1.21%",
      marketCap: "$2.95T",
      volume: "45.9M"
    },
    technicalAnalysis: {
      rsi: 58.34,
      rsiStatus: "neutral",
      trendAnalysis: {
        trend: "bullish",
        strength: "moderate"
      },
      movingAverages: {
        ema20: 191.45,
        ema50: 188.23,
        sma200: 181.76
      }
    },
    fundamentalAnalysis: {
      peRatio: 28.45,
      peStatus: "fair",
      eps: 6.81,
      dividendYield: 0.44
    }
  }
});
```

### AI Action Definitions

```typescript
// Real-time stock data fetching
useCopilotAction({
  name: "fetchStockData",
  description: "Fetches real-time stock data from TradingView Scanner API",
  parameters: [
    {
      name: "symbols",
      type: "string[]",
      description: "Stock symbols (e.g., ['NASDAQ:AAPL', 'NYSE:TSLA'])",
      required: false
    }
  ],
  handler: async ({symbols}) => {
    // TradingView API integration with error handling
    // Maps response arrays to named objects
    // Returns structured stock data
  }
});

// Technical analysis
useCopilotAction({
  name: "analyzeStockTechnicals",
  description: "Performs comprehensive technical analysis",
  parameters: [
    {
      name: "symbol",
      type: "string",
      description: "Stock symbol to analyze",
      required: true
    }
  ],
  handler: async ({symbol}) => {
    // Calculates RSI signals, trend analysis
    // Provides buy/sell recommendations
    // Returns technical insights
  }
});
```

---

## 5. Implementation Best Practices

### Error Handling
```typescript
try {
  const response = await fetch('https://scanner.tradingview.com/global/scan', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    throw new Error(`TradingView API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  // Process data with null checks for missing fields
} catch (error) {
  return {
    error: `Failed to fetch stock data: ${error.message}`,
    timestamp: new Date().toISOString()
  };
}
```

### Data Validation
- Handle `null` values gracefully for fundamental data
- Validate numeric ranges (RSI 0-100, etc.)
- Format large numbers (market cap, volume) with appropriate suffixes
- Implement caching for API rate limiting

### Performance Optimization
- Cache TradingView responses for 1-2 minutes
- Use dynamic imports for chart components
- Implement skeleton loading states
- Batch multiple symbol requests

---

## 6. Sample Analysis Output

### AI-Generated Stock Analysis

```markdown
## Apple Inc. (NASDAQ:AAPL) Analysis

### Executive Summary
AAPL shows **bullish momentum** with strong fundamentals. Price at $193.42 (+$2.31, +1.21%) trading above key moving averages.

### Technical Picture
| Indicator | Value | Signal |
|-----------|-------|--------|
| RSI (14) | 58.3 | Neutral - room for upside |
| Trend | Bullish | Price > EMA20 > EMA50 > SMA200 |
| MACD | 1.23/0.87 | Positive momentum |
| 52W Range | $164.08 - $199.62 | Near upper range |

### Fundamental Health
| Metric | Value | Assessment |
|--------|-------|------------|
| P/E Ratio | 28.5x | Fair valuation |
| EPS | $6.81 | Strong earnings |
| Dividend Yield | 0.44% | Low but stable |
| Market Cap | $2.95T | Mega-cap stability |

### Risk Factors
- **Beta 1.24**: Slightly more volatile than market
- **Volatility 28.5%**: Moderate risk level
- **Sector Risk**: Technology sector cyclicality

### Action Items
1. **Entry**: Consider positions on pullbacks to $188 (EMA50 support)
2. **Target**: Next resistance at $199.62 (52-week high)
3. **Stop Loss**: Below $181.76 (SMA200 support)
```

---

## 7. Advanced Features

### Multi-Stock Comparison
```json
{
  "symbols": ["NASDAQ:AAPL", "NASDAQ:MSFT", "NASDAQ:GOOGL"],
  "columns": ["name", "close", "Perf.Y", "fundamental.pe_ratio", "RSI"]
}
```

### Sector Analysis
```json
{
  "columns": ["sector", "Perf.YTD", "market_cap_basic", "volatility"],
  "range": [0, 100],
  "symbols": { "query": { "sectors": ["Technology"] } }
}
```

### Custom Screeners
```typescript
interface StockScreener {
  criteria: {
    peRatio: { min: 0, max: 25 };
    rsi: { min: 20, max: 80 };
    marketCap: { min: 1000000000 }; // $1B+
    sector: "Technology";
  };
}
```

---

## 8. Key Implementation Notes

1. **Column Mapping**: Always store the `columns` array with API requests for proper data mapping
2. **Rate Limiting**: TradingView API may have usage limits - implement caching and retry logic
3. **Real-Time Updates**: Consider WebSocket connections for live price feeds
4. **Mobile Optimization**: Ensure dashboard is responsive for mobile trading
5. **Compliance**: Add appropriate disclaimers for investment advice

---

This structure provides a **professional-grade financial dashboard** that rivals commercial platforms while maintaining simplicity for AI integration and user interaction.
# API Reference Guide

## Overview

This document provides comprehensive API documentation for the CopilotKit Financial Dashboard, including all endpoints, data structures, and integration patterns.

## Internal API Endpoints

### 1. `/api/copilotkit` - CopilotKit Runtime

**Method**: `POST`
**Purpose**: Handles AI chat interactions and executes CopilotKit actions
**Authentication**: Uses OpenAI API key from environment variables

#### Available Actions

##### `searchInternet`
Searches the internet for financial information using Tavily API.

**Parameters**:
```typescript
{
  query: string  // Search query (required)
}
```

**Response**:
```typescript
{
  results: Array<{
    title: string;
    url: string;
    content: string;
    score: number;
  }>
}
```

**Example Usage**:
```javascript
// Called automatically by AI when researching
searchInternet({query: "Apple Q4 2024 earnings report"})
```

##### `fetchStockData`
Fetches real-time stock data from TradingView Scanner API.

**Parameters**:
```typescript
{
  symbols?: string[];  // Default: ["NASDAQ:AAPL"]
  columns?: string[];  // Default: TRADINGVIEW_COLUMNS
}
```

**Response**:
```typescript
{
  totalCount: number;
  data: Array<{
    symbol: string;
    name: string;
    close: number;
    volume: number;
    rsi: number;
    // ... all mapped TradingView fields
  }>;
  timestamp: string;
  columns: string[];
  error?: string;
}
```

##### `analyzeStockTechnicals`
Performs comprehensive technical analysis on a stock.

**Parameters**:
```typescript
{
  symbol: string  // Stock symbol (e.g., "NASDAQ:AAPL")
}
```

**Response**:
```typescript
{
  symbol: string;
  name: string;
  price: number;
  technicalData: {
    rsi: number;
    ema20: number;
    ema50: number;
    sma200: number;
    macd: number;
    // ... other indicators
  };
  analysis: {
    trend: "Strong Bullish" | "Bullish" | "Bearish" | "Strong Bearish" | "Neutral";
    rsiSignal: "Oversold" | "Overbought" | "Neutral";
    volatility: string;
    beta: string | number;
  };
  timestamp: string;
  error?: string;
}
```

### 2. `/api/stock-data` - Stock Data Proxy

**Method**: `POST`
**Purpose**: Server-side proxy to TradingView Scanner API
**CORS**: Enabled for cross-origin requests

#### Request Format
```typescript
{
  symbols?: string[];    // Array of stock symbols
  columns?: string[];    // Data columns to fetch
}
```

#### Response Format
```typescript
{
  totalCount: number;
  data: Array<MappedStockData>;
  timestamp: string;
  columns: string[];
  error?: string;
}
```

#### Example Request
```bash
curl -X POST http://localhost:3000/api/stock-data \
  -H "Content-Type: application/json" \
  -d '{
    "symbols": ["NASDAQ:AAPL", "NYSE:TSLA"],
    "columns": ["name", "close", "volume", "RSI"]
  }'
```

## External API Integrations

### TradingView Scanner API

**Base URL**: `https://scanner.tradingview.com/global/scan`
**Method**: `POST`
**Rate Limiting**: Recommended to cache responses for 1 minute

#### Supported Columns

##### Basic Data
```typescript
"name"              // Company name
"exchange"          // Stock exchange
"close"             // Current/last price
"volume"            // Trading volume
"change"            // Price change ($)
"market_cap_basic"  // Market capitalization
"price_52_week_high" // 52-week high
"price_52_week_low"  // 52-week low
```

##### Performance Data
```typescript
"Perf.W"    // 1-week performance %
"Perf.1M"   // 1-month performance %
"Perf.6M"   // 6-month performance %
"Perf.YTD"  // Year-to-date performance %
"Perf.Y"    // 1-year performance %
```

##### Technical Indicators
```typescript
"RSI"                      // Relative Strength Index
"EMA20"                    // 20-period Exponential Moving Average
"EMA50"                    // 50-period Exponential Moving Average
"SMA200"                   // 200-period Simple Moving Average
"MACD.macd"                // MACD line
"MACD.signal"              // MACD signal line
"ADX"                      // Average Directional Index
"ATR"                      // Average True Range
"relative_volume_10d_calc" // Relative volume (10-day)
"beta_1_year"              // Beta coefficient
"volatility"               // Price volatility
```

##### Fundamental Data
```typescript
"fundamental.pe_ratio"        // Price-to-Earnings ratio
"fundamental.pb_ratio"        // Price-to-Book ratio
"fundamental.ev_ebitda"       // Enterprise Value to EBITDA
"fundamental.eps"             // Earnings Per Share
"fundamental.net_income"      // Net Income
"fundamental.operating_margin" // Operating Margin
"fundamental.debt_to_equity"  // Debt-to-Equity ratio
"fundamental.current_ratio"   // Current Ratio
"fundamental.roe"             // Return on Equity
"fundamental.roa"             // Return on Assets
"fundamental.dividend_yield"  // Dividend Yield
"fundamental.dividend_rate"   // Dividend Rate
```

##### Sector & Industry
```typescript
"sector"    // Sector classification
"industry"  // Industry classification
```

#### Example TradingView Request
```json
{
  "columns": [
    "name", "close", "volume", "RSI", "EMA20", "fundamental.pe_ratio"
  ],
  "range": [0, 10],
  "symbols": {
    "tickers": ["NASDAQ:AAPL", "NYSE:TSLA", "NASDAQ:GOOGL"]
  }
}
```

#### Response Mapping
The raw TradingView response is mapped using `mapTradingViewResponse()`:

```typescript
// Raw response format
{
  data: [
    {
      s: "NASDAQ:AAPL",  // symbol
      d: [193.42, 45000000, 58.3, 191.45, 28.5]  // data array
    }
  ]
}

// Mapped to
{
  symbol: "NASDAQ:AAPL",
  close: 193.42,
  volume: 45000000,
  rsi: 58.3,
  ema20: 191.45,
  peRatio: 28.5
}
```

### Tavily Search API

**Purpose**: Internet search for market research and news
**Authentication**: API key required (`TAVILY_API_KEY`)

#### Usage Pattern
```typescript
import { tavily } from '@tavily/core';

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });
const results = await tvly.search(query, { max_results: 5 });
```

## Data Structures

### Core Interfaces

#### StockData
```typescript
interface StockData {
  symbol: string;      // "NASDAQ:AAPL"
  name: string;        // "Apple Inc."
  exchange: string;    // "NASDAQ"
  close: number;       // Current price
  change: number;      // Price change ($)
  changePercent: number; // Price change (%)
  volume: number;      // Trading volume
  marketCap: number;   // Market capitalization
  high52Week: number;  // 52-week high
  low52Week: number;   // 52-week low
}
```

#### TechnicalIndicators
```typescript
interface TechnicalIndicators {
  symbol: string;
  rsi: number;           // RSI (0-100)
  macd: number;          // MACD line
  macdSignal: number;    // MACD signal line
  ema20: number;         // 20-day EMA
  ema50: number;         // 50-day EMA
  sma200: number;        // 200-day SMA
  adx: number;           // ADX strength
  atr: number;           // Average True Range
  relativeVolume: number; // Relative volume
}
```

#### FundamentalData
```typescript
interface FundamentalData {
  symbol: string;
  peRatio: number | null;        // P/E ratio
  pbRatio: number | null;        // P/B ratio
  evEbitda: number | null;       // EV/EBITDA
  eps: number | null;            // Earnings per share
  netIncome: number | null;      // Net income
  operatingMargin: number | null; // Operating margin (decimal)
  debtToEquity: number | null;   // Debt-to-equity ratio
  currentRatio: number | null;   // Current ratio
  roe: number | null;            // Return on equity (decimal)
  roa: number | null;            // Return on assets (decimal)
  dividendYield: number | null;  // Dividend yield (decimal)
  dividendRate: number | null;   // Dividend rate ($)
}
```

#### PerformanceData
```typescript
interface PerformanceData {
  symbol: string;
  perfWeek: number;    // 1-week performance (%)
  perf1Month: number;  // 1-month performance (%)
  perf6Month: number;  // 6-month performance (%)
  perfYTD: number;     // Year-to-date performance (%)
  perfYear: number;    // 1-year performance (%)
}
```

#### RiskData
```typescript
interface RiskData {
  symbol: string;
  beta: number;        // Beta coefficient
  volatility: number;  // Price volatility (decimal)
  sector: string;      // Sector name
  industry: string;    // Industry name
}
```

## Stock Service API

### StockService Class

#### Methods

##### `fetchStockData(symbols?, columns?, useCache?)`
```typescript
async fetchStockData(
  symbols: string[] = ["NASDAQ:AAPL"],
  columns: string[] = TRADINGVIEW_COLUMNS,
  useCache: boolean = true
): Promise<StockApiResponse>
```

##### `analyzeStockTechnicals(symbol, useCache?)`
```typescript
async analyzeStockTechnicals(
  symbol: string,
  useCache: boolean = true
): Promise<TechnicalAnalysisResponse>
```

##### `getStockDataWithFallback(symbols?, columns?)`
```typescript
async getStockDataWithFallback(
  symbols: string[] = ["NASDAQ:AAPL"],
  columns: string[] = TRADINGVIEW_COLUMNS
): Promise<StockApiResponse>
```

##### Utility Methods
```typescript
clearCache(): void
getCacheInfo(): Array<{key: string; age: number; ttl: number}>
```

#### Singleton Access
```typescript
import { stockService } from '../lib/stock-service';

// Use singleton instance
const data = await stockService.fetchStockData(['NASDAQ:AAPL']);
```

## Error Handling

### API Error Responses
All APIs return consistent error structures:

```typescript
{
  success: false,
  data: [],
  timestamp: string,
  error: string,  // Human-readable error message
  // ... other response fields with default values
}
```

### Common Error Scenarios

1. **Network Failures**: Timeout or connection issues
2. **Rate Limiting**: Too many requests to TradingView API
3. **Invalid Symbols**: Non-existent stock symbols
4. **API Key Issues**: Missing or invalid environment variables
5. **Data Parsing**: Malformed API responses

### Error Handling Patterns

```typescript
try {
  const result = await stockService.fetchStockData(symbols);
  if (result.error) {
    // Handle API-level errors
    setError(result.error);
    return;
  }
  // Process successful response
} catch (error) {
  // Handle network/system errors
  setError(error.message);
}
```

## Rate Limits & Caching

### Caching Strategy
- **TTL**: 60 seconds (1 minute)
- **Storage**: In-memory Map
- **Key Format**: `${symbols.join(',')}:${columns.join(',')}`
- **Bypass**: `useCache: false` or `forceRefresh: true`

### Rate Limiting Best Practices
1. Use caching to reduce API calls
2. Implement exponential backoff for failures
3. Monitor API usage and implement request queuing if needed
4. Consider upgrading to paid TradingView plans for higher limits

## Environment Variables

```bash
# Required for CopilotKit AI functionality
OPENAI_API_KEY=sk-...

# Required for internet search capability
TAVILY_API_KEY=tvly-...

# Optional: For enhanced TradingView API access
TRADINGVIEW_API_KEY=...  # If available
```

## Testing API Endpoints

### Using curl

```bash
# Test stock data endpoint
curl -X POST http://localhost:3000/api/stock-data \
  -H "Content-Type: application/json" \
  -d '{"symbols": ["NASDAQ:AAPL"]}'

# Test CopilotKit endpoint (requires proper chat format)
curl -X POST http://localhost:3000/api/copilotkit \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{
      "role": "user",
      "content": "Get data for Apple stock"
    }]
  }'
```

### Using JavaScript

```javascript
// Fetch stock data directly
const response = await fetch('/api/stock-data', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    symbols: ['NASDAQ:AAPL', 'NYSE:TSLA'],
    columns: ['name', 'close', 'volume', 'RSI']
  })
});
const data = await response.json();

// Use stock service (client-side)
import { stockService } from '../lib/stock-service';
const result = await stockService.fetchStockData(['NASDAQ:AAPL']);
```

This API reference provides complete documentation for integrating with and extending the financial dashboard's data capabilities.
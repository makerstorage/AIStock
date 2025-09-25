# CopilotKit Integration Guide

## Overview

This document provides comprehensive guidance on how CopilotKit is integrated into the financial dashboard, including setup patterns, action implementations, and best practices for AI-powered features.

## CopilotKit Architecture

### Integration Flow
```
User Input → CopilotSidebar → CopilotKit Runtime → OpenAI API → Actions → Dashboard Updates
```

### Core Components

1. **CopilotKit Provider** (`app/layout.tsx`) - Application wrapper
2. **CopilotKit Runtime** (`app/api/copilotkit/route.ts`) - Backend actions
3. **CopilotSidebar** (`app/page.tsx`) - Chat interface
4. **CopilotReadable** (`components/Dashboard.tsx`) - Data exposure to AI
5. **CopilotActions** (`components/Dashboard.tsx`) - Frontend action handlers

## Setup and Configuration

### 1. Provider Setup

```typescript
// app/layout.tsx
import { CopilotKit } from "@copilotkit/react-core";
import "@copilotkit/react-ui/styles.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <CopilotKit
          runtimeUrl="/api/copilotkit"
          showDevConsole={false} // Set to true for debugging
        >
          {children}
        </CopilotKit>
      </body>
    </html>
  );
}
```

### 2. Runtime Configuration

```typescript
// app/api/copilotkit/route.ts
import {
  CopilotRuntime,
  OpenAIAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from '@copilotkit/runtime';

const serviceAdapter = new OpenAIAdapter({
  // Uses OPENAI_API_KEY from environment
});

const runtime = new CopilotRuntime({
  actions: () => {
    return [
      // Action definitions here
    ];
  }
});

export const POST = async (req: NextRequest) => {
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter,
    endpoint: '/api/copilotkit',
  });

  return handleRequest(req);
};
```

### 3. Sidebar Integration

```typescript
// app/page.tsx
import { CopilotSidebar } from "@copilotkit/react-ui";
import { CustomAssistantMessage } from "../components/AssistantMessage";
import { prompt } from "../lib/prompt";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main>
        <Dashboard />
      </main>
      <CopilotSidebar
        instructions={prompt}
        AssistantMessage={CustomAssistantMessage}
        labels={{
          title: "Data Assistant",
          initial: "Hello, I'm here to help you understand your data. How can I help?",
          placeholder: "Ask about sales, trends, or metrics...",
        }}
      />
    </div>
  );
}
```

## Action Implementation Patterns

### Backend Actions (API Route)

#### 1. Internet Search Action
```typescript
// app/api/copilotkit/route.ts
{
  name: "searchInternet",
  description: "Searches the internet for financial information and market news.",
  parameters: [
    {
      name: "query",
      type: "string",
      description: "The search query for financial information or news.",
      required: true,
    },
  ],
  handler: async ({query}: {query: string}) => {
    const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });
    const results = await tvly.search(query, {max_results: 5});
    return {
      query,
      results: results.map(result => ({
        title: result.title,
        url: result.url,
        content: result.content,
        score: result.score
      })),
      timestamp: new Date().toISOString()
    };
  },
}
```

#### 2. Stock Data Fetching Action
```typescript
{
  name: "fetchStockData",
  description: "Fetches real-time stock data with technical and fundamental analysis.",
  parameters: [
    {
      name: "symbols",
      type: "string[]",
      description: "Stock symbols in TradingView format (e.g., ['NASDAQ:AAPL', 'NYSE:TSLA'])",
      required: false,
    },
    {
      name: "columns",
      type: "string[]",
      description: "Specific data columns to fetch (uses defaults if not specified)",
      required: false,
    }
  ],
  handler: async ({
    symbols = ["NASDAQ:AAPL"],
    columns = TRADINGVIEW_COLUMNS
  }: {
    symbols?: string[];
    columns?: string[];
  }) => {
    try {
      const requestBody = {
        columns: columns,
        range: [0, symbols.length],
        symbols: { tickers: symbols }
      };

      const response = await fetch('https://scanner.tradingview.com/global/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();
      const mappedData = data.data?.map((item: any) => ({
        symbol: item.s,
        ...mapTradingViewResponse(columns, item.d)
      })) || [];

      return {
        totalCount: data.totalCount || 0,
        data: mappedData,
        timestamp: new Date().toISOString(),
        symbols: symbols,
        success: true
      };
    } catch (error) {
      return {
        error: `Failed to fetch stock data: ${error instanceof Error ? error.message : 'Unknown error'}`,
        symbols: symbols,
        timestamp: new Date().toISOString(),
        success: false
      };
    }
  },
}
```

#### 3. Technical Analysis Action
```typescript
{
  name: "analyzeStockTechnicals",
  description: "Performs comprehensive technical analysis including trend analysis and indicator signals.",
  parameters: [
    {
      name: "symbol",
      type: "string",
      description: "Stock symbol to analyze (e.g., 'NASDAQ:AAPL')",
      required: true,
    }
  ],
  handler: async ({symbol}: {symbol: string}) => {
    try {
      const technicalColumns = [
        "name", "close", "RSI", "EMA20", "EMA50", "SMA200",
        "MACD.macd", "MACD.signal", "ADX", "ATR", "relative_volume_10d_calc",
        "volatility", "beta_1_year"
      ];

      // Fetch data with technical columns
      const response = await fetch('https://scanner.tradingview.com/global/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        body: JSON.stringify({
          columns: technicalColumns,
          range: [0, 1],
          symbols: { tickers: [symbol] }
        })
      });

      const data = await response.json();
      if (!data.data || data.data.length === 0) {
        return { error: `No data found for symbol: ${symbol}` };
      }

      const stockData = mapTradingViewResponse(technicalColumns, data.data[0].d);

      // Perform analysis
      const analysis = performTechnicalAnalysis(stockData);

      return {
        symbol,
        name: stockData.name,
        price: stockData.close,
        technicalData: stockData,
        analysis,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        error: `Technical analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        symbol,
        timestamp: new Date().toISOString()
      };
    }
  },
}
```

### Frontend Actions (Dashboard Component)

#### 1. Data Fetching with UI Updates
```typescript
// components/Dashboard.tsx
import { useCopilotAction } from "@copilotkit/react-core";

useCopilotAction({
  name: "fetchStockData",
  available: "enabled",
  description: "Fetches real-time stock data from TradingView and updates the dashboard display.",
  parameters: [
    {
      name: "symbols",
      type: "string[]",
      description: "Array of stock symbols to fetch (e.g., ['NASDAQ:AAPL', 'NYSE:TSLA'])",
      required: false,
    }
  ],
  handler: async ({symbols = [currentSymbol]}) => {
    const symbol = symbols[0] || currentSymbol;
    await fetchStockData(symbol, true); // Force refresh
    return `Successfully fetched fresh data for ${symbol}. Dashboard updated with latest market information including price, technical indicators, and fundamental metrics.`;
  },
  render: ({args, status}) => {
    return (
      <SearchResults
        query={`Fetching real-time data for ${args.symbols?.join(', ') || currentSymbol}`}
        status={status}
      />
    );
  }
});
```

#### 2. Stock Symbol Switching
```typescript
useCopilotAction({
  name: "changeStock",
  available: "enabled",
  description: "Changes the stock symbol being displayed on the dashboard to analyze a different company.",
  parameters: [
    {
      name: "symbol",
      type: "string",
      description: "Stock symbol to display in TradingView format (e.g., 'NASDAQ:AAPL', 'NYSE:TSLA', 'BIST:THYAO')",
      required: true,
    }
  ],
  handler: async ({symbol}) => {
    changeSymbol(symbol);
    return `Dashboard switched to ${symbol}. Fetching latest market data, technical indicators, and fundamental analysis...`;
  },
  render: ({args, status}) => {
    return (
      <SearchResults
        query={`Changing dashboard to display ${args.symbol}`}
        status={status}
      />
    );
  }
});
```

#### 3. Manual Refresh Action
```typescript
useCopilotAction({
  name: "refreshDashboard",
  available: "enabled",
  description: "Manually refreshes all dashboard data with the latest stock market information.",
  parameters: [],
  handler: async () => {
    await fetchStockData(currentSymbol, true);
    return `Dashboard refreshed with latest market data for ${currentSymbol}. All charts and metrics updated with real-time information.`;
  },
  render: ({status}) => {
    return (
      <SearchResults
        query={`Refreshing dashboard data for ${currentSymbol}`}
        status={status}
      />
    );
  }
});
```

#### 4. Technical Analysis Action
```typescript
useCopilotAction({
  name: "analyzeStockTechnicals",
  available: "enabled",
  description: "Performs comprehensive technical analysis on the current or specified stock with trend analysis.",
  parameters: [
    {
      name: "symbol",
      type: "string",
      description: "Stock symbol to analyze (defaults to current dashboard stock if not specified)",
      required: false,
    }
  ],
  handler: async ({symbol = currentSymbol}) => {
    const analysis = getTrendAnalysis();
    const currentData = {
      symbol,
      price: stockData.close,
      rsi: technicalData.rsi,
      rsiStatus: technicalData.rsi < 30 ? 'oversold' : technicalData.rsi > 70 ? 'overbought' : 'neutral',
      trend: analysis.trend,
      strength: analysis.strength,
      movingAverages: {
        ema20: technicalData.ema20,
        ema50: technicalData.ema50,
        sma200: technicalData.sma200
      },
      analysis: `${stockData.name} (${symbol}) shows ${analysis.trend} trend with ${analysis.strength} strength. RSI at ${technicalData.rsi.toFixed(1)} indicates ${technicalData.rsi < 30 ? 'oversold' : technicalData.rsi > 70 ? 'overbought' : 'neutral'} conditions.`
    };

    return currentData;
  },
  render: ({args, status}) => {
    return (
      <SearchResults
        query={`Analyzing technical indicators for ${args.symbol || currentSymbol}`}
        status={status}
      />
    );
  }
});
```

## Data Exposure with CopilotReadable

### Dashboard Data Context
```typescript
// components/Dashboard.tsx
import { useCopilotReadable } from "@copilotkit/react-core";

useCopilotReadable({
  description: `Real-time stock market dashboard data for ${stockData.name} (${stockData.symbol}) - Last updated: ${loadingState.lastUpdated?.toLocaleTimeString() || 'Loading...'}`,
  value: {
    stockOverview: {
      symbol: stockData.symbol,
      name: stockData.name,
      currentPrice: stockData.close,
      dailyChange: stockData.change,
      dailyChangePercent: `${stockData.changePercent > 0 ? '+' : ''}${stockData.changePercent.toFixed(2)}%`,
      marketCap: formatMarketCap(stockData.marketCap),
      volume: formatVolume(stockData.volume),
      high52Week: stockData.high52Week,
      low52Week: stockData.low52Week,
      lastUpdated: loadingState.lastUpdated?.toISOString()
    },
    technicalAnalysis: {
      rsi: technicalData.rsi,
      rsiStatus: technicalData.rsi < 30 ? 'oversold' : technicalData.rsi > 70 ? 'overbought' : 'neutral',
      macd: technicalData.macd,
      macdSignal: technicalData.macdSignal,
      ema20: technicalData.ema20,
      ema50: technicalData.ema50,
      sma200: technicalData.sma200,
      trendAnalysis: getTrendAnalysis(),
      adx: technicalData.adx,
      atr: technicalData.atr,
      relativeVolume: technicalData.relativeVolume
    },
    fundamentalAnalysis: {
      peRatio: fundamentalData.peRatio,
      peStatus: getPEStatus(fundamentalData.peRatio),
      pbRatio: fundamentalData.pbRatio,
      evEbitda: fundamentalData.evEbitda,
      eps: fundamentalData.eps,
      dividendYield: fundamentalData.dividendYield,
      roe: fundamentalData.roe,
      roa: fundamentalData.roa,
      debtToEquity: fundamentalData.debtToEquity
    },
    performanceMetrics: {
      perfWeek: performanceData.perfWeek,
      perf1Month: performanceData.perf1Month,
      perf6Month: performanceData.perf6Month,
      perfYTD: performanceData.perfYTD,
      perfYear: performanceData.perfYear
    },
    riskMetrics: {
      beta: riskData.beta,
      volatility: riskData.volatility,
      sector: riskData.sector,
      industry: riskData.industry
    },
    loadingState: {
      isLoading: loadingState.isLoading,
      error: loadingState.error,
      lastUpdated: loadingState.lastUpdated?.toISOString()
    }
  }
});
```

### Time-based Context
```typescript
// app/page.tsx
import { useCopilotReadable } from "@copilotkit/react-core";

export default function Home() {
  // Provide current time context for AI
  useCopilotReadable({
    description: "Current time and date information",
    value: {
      currentTime: new Date().toLocaleTimeString(),
      currentDate: new Date().toLocaleDateString(),
      timestamp: new Date().toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      marketHours: getMarketHours() // Custom function to determine market status
    }
  });

  return (
    // ... component JSX
  );
}
```

## AI Assistant Persona

### Financial Analyst Configuration
```typescript
// lib/prompt.ts
export const prompt = `
You are an AI Financial Analyst specializing in stock market analysis and investment insights.

## Your Expertise
You excel at analyzing stock market data, technical indicators, fundamental metrics, and providing actionable investment insights. You have access to real-time stock data through TradingView Scanner API and can perform comprehensive financial analysis.

## Available Tools & Data
- **fetchStockData**: Get real-time stock information including price, volume, technical indicators, and fundamentals
- **analyzeStockTechnicals**: Perform deep technical analysis with RSI, MACD, moving averages, and trend analysis
- **searchInternet**: Research market news, earnings reports, and financial information
- **changeStock**: Switch dashboard to analyze different stocks
- **refreshDashboard**: Update all data with latest market information
- **Current Dashboard**: Real-time financial data for the currently selected stock

## Analysis Framework
When analyzing stocks, consider these key areas:

### Technical Analysis
- **Trend Analysis**: Price momentum using EMA20, EMA50, SMA200 alignment
- **Momentum Indicators**: RSI levels (oversold <30, overbought >70), MACD signals
- **Volume Confirmation**: Relative volume patterns and price confirmation
- **Support/Resistance**: 52-week high/low levels and key price targets

### Fundamental Analysis
- **Valuation Metrics**: P/E ratio (<15 undervalued, >30 overvalued), P/B ratio, EV/EBITDA
- **Profitability**: EPS growth trends, ROE, ROA, operating margins
- **Financial Health**: Debt-to-equity ratio, current ratio, cash flow strength
- **Growth Indicators**: Revenue growth, dividend yield and sustainability

### Risk Assessment
- **Market Risk**: Beta coefficient (>1 higher volatility, <1 lower volatility)
- **Price Volatility**: Historical volatility patterns and ranges
- **Sector Performance**: Industry trends and peer comparison analysis
- **Market Conditions**: Overall market sentiment and economic factors

## Communication Style
- **Concise & Actionable**: Provide clear insights with specific recommendations
- **Data-Driven**: Support analysis with concrete metrics and ratios
- **Context-Aware**: Compare performance to sector peers and market benchmarks
- **Visual Format**: Use markdown tables and formatting for clarity
- **Risk-Conscious**: Always mention both opportunities and potential risks
- **Educational**: Explain the reasoning behind technical and fundamental assessments

## Response Structure
For stock analysis, use this format:

### Executive Summary
Brief overview with key recommendation (Buy/Hold/Sell) and price target if applicable

### Technical Picture
- Current trend direction and strength
- Key technical levels (support/resistance)
- Momentum indicators status
- Volume analysis

### Fundamental Health
- Valuation assessment
- Profitability metrics
- Financial strength indicators
- Growth prospects

### Risk Factors
- Volatility considerations
- Sector-specific risks
- Market condition impacts
- Potential catalysts (positive/negative)

### Action Items
Specific recommendations for different investor types (conservative/aggressive)

## Example Analysis Format
| Metric | Current Value | Assessment | Target/Benchmark |
|--------|---------------|------------|------------------|
| Current Price | $193.42 | Above 20-day EMA | Support at $190 |
| RSI (14) | 58.3 | Neutral zone | Watch for >70 or <30 |
| P/E Ratio | 28.5 | Fair valuation | Sector avg: 25.2 |

Remember: Focus on actionable insights that help users make informed investment decisions. Always provide context for your analysis and explain the "why" behind recommendations.
`;
```

## Custom UI Components

### Assistant Message Component
```typescript
// components/AssistantMessage.tsx
import { AssistantMessageProps } from "@copilotkit/react-ui";
import { Markdown } from "@copilotkit/react-ui";
import { Loader } from "lucide-react";

export const CustomAssistantMessage = (props: AssistantMessageProps) => {
  const { message, isLoading, subComponent } = props;

  return (
    <div className="pb-4">
      {(message || isLoading) && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            <Markdown content={message || ""} />
            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-blue-500">
                <Loader className="h-3 w-3 animate-spin" />
                <span>Analyzing market data...</span>
              </div>
            )}
          </div>
        </div>
      )}

      {subComponent && <div className="mt-2">{subComponent}</div>}
    </div>
  );
};
```

### Search Results Component
```typescript
// components/generative-ui/SearchResults.tsx
interface SearchResultsProps {
  query: string;
  status: 'idle' | 'executing' | 'complete' | 'failed';
  results?: any[];
}

export function SearchResults({ query, status, results }: SearchResultsProps) {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 my-2">
      <div className="flex items-center gap-2 text-sm">
        {status === 'executing' && (
          <>
            <Loader className="h-4 w-4 animate-spin text-blue-500" />
            <span className="text-blue-700">{query}...</span>
          </>
        )}
        {status === 'complete' && (
          <>
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-green-700">Completed: {query}</span>
          </>
        )}
        {status === 'failed' && (
          <>
            <AlertCircle className="h-4 w-4 text-red-500" />
            <span className="text-red-700">Failed: {query}</span>
          </>
        )}
      </div>
      {results && results.length > 0 && (
        <div className="mt-2 text-xs text-gray-600">
          Found {results.length} results
        </div>
      )}
    </div>
  );
}
```

## Styling Integration

### CopilotKit CSS Variables
```css
/* app/globals.css */
:root {
  /* Primary CopilotKit colors */
  --copilot-kit-primary-color: #3b82f6;
  --copilot-kit-contrast-color: white;
  --copilot-kit-secondary-contrast-color: #1e293b;
  --copilot-kit-background-color: white;
  --copilot-kit-muted-color: #64748b;

  /* Border and spacing */
  --copilot-kit-separator-color: rgba(0, 0, 0, 0.08);
  --copilot-kit-border-color: #e2e8f0;
  --copilot-kit-border-radius: 0.5rem;
  --copilot-kit-shadow-color: rgba(0, 0, 0, 0.1);

  /* Input styling */
  --copilot-kit-input-border-color: #e2e8f0;
  --copilot-kit-input-focus-border-color: #3b82f6;
  --copilot-kit-input-focus-ring-color: rgba(59, 130, 246, 0.5);

  /* Typography */
  --copilot-kit-font-family: var(--font-sans);

  /* Interactive elements */
  --copilot-kit-scrollbar-color: rgba(0, 0, 0, 0.2);
  --copilot-kit-response-button-color: #1e293b;
  --copilot-kit-response-button-background-color: white;
}

.dark {
  --copilot-kit-background-color: #0f172a;
  --copilot-kit-secondary-contrast-color: #f8fafc;
  --copilot-kit-muted-color: #94a3b8;
  --copilot-kit-separator-color: rgba(255, 255, 255, 0.08);
  --copilot-kit-border-color: #334155;
  --copilot-kit-shadow-color: rgba(0, 0, 0, 0.3);
  --copilot-kit-input-border-color: #334155;
  --copilot-kit-response-button-color: #f8fafc;
  --copilot-kit-response-button-background-color: #1e293b;
  --copilot-kit-scrollbar-color: rgba(255, 255, 255, 0.2);
}

/* Custom CopilotKit component styling */
.copilotKitSidebar .copilotKitWindow {
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.copilotKitButton {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.copilotKitMessage.copilotKitUserMessage {
  margin-bottom: 30px;
  margin-top: 15px;
}
```

## Advanced Patterns

### 1. Conditional Action Availability
```typescript
useCopilotAction({
  name: "performTechnicalAnalysis",
  available: stockData.symbol ? "enabled" : "disabled", // Dynamic availability
  description: "Analyze technical indicators for the current stock",
  // ... rest of configuration
});
```

### 2. Action Chaining
```typescript
useCopilotAction({
  name: "compareStocks",
  description: "Compare multiple stocks and update dashboard",
  handler: async ({symbols}) => {
    const results = [];
    for (const symbol of symbols) {
      const data = await fetchStockData(symbol, true);
      results.push(data);
    }
    // Update dashboard with comparison view
    setComparisonData(results);
    return `Compared ${symbols.length} stocks: ${symbols.join(', ')}`;
  }
});
```

### 3. Error Recovery Patterns
```typescript
useCopilotAction({
  name: "fetchStockDataWithRetry",
  handler: async ({symbol}) => {
    try {
      return await fetchStockData(symbol, true);
    } catch (error) {
      // Retry with cached data
      try {
        return await fetchStockData(symbol, false);
      } catch (retryError) {
        return {
          error: "Failed to fetch data. Using fallback information.",
          symbol,
          fallback: true
        };
      }
    }
  }
});
```

## Debugging and Development

### 1. Enable Debug Mode
```typescript
// app/layout.tsx
<CopilotKit
  runtimeUrl="/api/copilotkit"
  showDevConsole={process.env.NODE_ENV === 'development'} // Debug only in dev
>
```

### 2. Action Logging
```typescript
// Add logging to action handlers
handler: async ({symbol}) => {
  console.log('🔍 Analyzing symbol:', symbol);
  const start = performance.now();

  try {
    const result = await performAnalysis(symbol);
    console.log(`✅ Analysis completed in ${performance.now() - start}ms`);
    return result;
  } catch (error) {
    console.error('❌ Analysis failed:', error);
    throw error;
  }
}
```

### 3. Context Monitoring
```typescript
// Log what data is being exposed to AI
useCopilotReadable({
  description: "Dashboard context",
  value: contextData,
  onUpdate: (data) => {
    console.log('📊 Context updated:', Object.keys(data));
  }
});
```

## Best Practices

### 1. Action Design
- Keep actions focused and single-purpose
- Use descriptive names and comprehensive descriptions
- Provide clear parameter documentation
- Handle errors gracefully with informative messages

### 2. Data Exposure
- Only expose relevant data to reduce context size
- Update CopilotReadable when state changes
- Use descriptive descriptions for better AI understanding
- Structure data hierarchically for easy navigation

### 3. Performance
- Cache API responses appropriately
- Use React optimization patterns (useCallback, useMemo)
- Minimize context size in CopilotReadable
- Implement proper loading states

### 4. User Experience
- Provide visual feedback during action execution
- Use consistent styling with the application theme
- Handle errors gracefully with user-friendly messages
- Make actions feel responsive and integrated

This comprehensive integration guide ensures optimal CopilotKit implementation for AI-powered financial analysis capabilities.
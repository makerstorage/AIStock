# Development Guide

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (preferred), npm, or yarn
- OpenAI API key
- Tavily API key (optional, for internet search)

### Environment Setup

1. **Clone and Install**
```bash
cd copilot-chat-with-your-data
pnpm install
```

2. **Environment Variables**
Create `.env.local`:
```bash
OPENAI_API_KEY=sk-your-openai-key-here
TAVILY_API_KEY=tvly-your-tavily-key-here  # Optional
```

3. **Development Server**
```bash
pnpm dev
# Open http://localhost:3000
```

### Development Commands

```bash
pnpm dev          # Start development server with Turbopack
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm type-check   # Run TypeScript compiler check
```

## Project Structure

```
copilot-chat-with-your-data/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes
│   │   ├── copilotkit/          # CopilotKit runtime
│   │   └── stock-data/          # Stock data proxy
│   ├── globals.css              # Global styles and theming
│   ├── layout.tsx               # Root layout with CopilotKit
│   └── page.tsx                 # Main dashboard page
├── components/                   # React components
│   ├── ui/                      # Reusable UI components
│   │   ├── area-chart.tsx
│   │   ├── bar-chart.tsx
│   │   ├── pie-chart.tsx
│   │   └── card.tsx
│   ├── generative-ui/           # CopilotKit render components
│   ├── Dashboard.tsx            # Main dashboard component
│   ├── Header.tsx               # App header
│   ├── Footer.tsx               # App footer
│   └── AssistantMessage.tsx     # Custom AI message component
├── data/                        # Data layer
│   └── dashboard-data.ts        # Interfaces, defaults, mapping
├── lib/                         # Utility libraries
│   ├── stock-service.ts         # Stock API service
│   ├── prompt.ts                # AI assistant persona
│   └── utils.ts                 # Utility functions
├── docs/                        # Documentation
│   ├── architecture.md          # System architecture
│   ├── api-reference.md         # API documentation
│   └── development-guide.md     # This file
└── CLAUDE.md                    # Claude Code instructions
```

## Component Development Patterns

### 1. State Management

#### Dashboard State Pattern
```typescript
// Separate state for different data types
const [stockData, setStockData] = useState<StockData>(defaultStockData);
const [technicalData, setTechnicalData] = useState<TechnicalIndicators>(defaultTechnicalData);
const [loadingState, setLoadingState] = useState<LoadingState>({
  isLoading: true,
  error: null,
  lastUpdated: null
});

// Centralized data fetching
const fetchStockData = useCallback(async (symbol: string, forceRefresh: boolean = false) => {
  setLoadingState(prev => ({ ...prev, isLoading: true, error: null }));
  try {
    const response = await stockService.fetchStockData([symbol], TRADINGVIEW_COLUMNS, !forceRefresh);
    // Update all related state objects
    setStockData(mappedStockData);
    setTechnicalData(mappedTechnicalData);
    // ... other state updates
  } catch (error) {
    setLoadingState(prev => ({ ...prev, error: error.message }));
  }
}, []);
```

#### Error Handling Pattern
```typescript
interface LoadingState {
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

// UI error display
{loadingState.error && (
  <div className="text-red-500 text-sm">
    Error: {loadingState.error}
  </div>
)}
```

### 2. CopilotKit Integration

#### CopilotReadable Pattern
```typescript
import { useCopilotReadable } from "@copilotkit/react-core";

// Expose data to AI assistant
useCopilotReadable({
  description: `Real-time stock market dashboard data for ${stockData.name} (${stockData.symbol})`,
  value: {
    stockOverview: {
      symbol: stockData.symbol,
      currentPrice: stockData.close,
      // ... other relevant data
    },
    technicalAnalysis: {
      rsi: technicalData.rsi,
      trend: getTrendAnalysis(),
      // ... technical indicators
    }
  }
});
```

#### CopilotAction Pattern
```typescript
import { useCopilotAction } from "@copilotkit/react-core";

useCopilotAction({
  name: "fetchStockData",
  available: "enabled",
  description: "Fetches real-time stock data and updates dashboard",
  parameters: [
    {
      name: "symbols",
      type: "string[]",
      description: "Stock symbols to fetch",
      required: false,
    }
  ],
  handler: async ({symbols = [currentSymbol]}) => {
    await fetchStockData(symbols[0], true);
    return `Successfully updated data for ${symbols[0]}`;
  },
  render: ({args, status}) => (
    <SearchResults
      query={`Fetching data for ${args.symbols?.join(', ')}`}
      status={status}
    />
  )
});
```

### 3. Chart Component Pattern

#### Using Tremor Charts
```typescript
import { AreaChart } from "./ui/area-chart";

<AreaChart
  data={priceHistoryData}
  index="date"
  categories={["price"]}
  colors={["#3b82f6"]}
  valueFormatter={(value) => `$${value.toFixed(2)}`}
  showLegend={false}
  showGrid={true}
/>
```

#### Custom Chart Styling
```typescript
const colors = {
  priceChart: ["#3b82f6", "#64748b"],
  performance: ["#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
  technical: ["#6366f1", "#8b5cf6", "#ec4899"],
};

// Color-coded indicators
const rsiColor = rsi < 30 ? 'text-green-600' :
                 rsi > 70 ? 'text-red-600' : 'text-gray-900';
```

## Adding New Features

### 1. Adding New Stock Indicators

#### Step 1: Update TradingView Columns
```typescript
// data/dashboard-data.ts
export const TRADINGVIEW_COLUMNS = [
  // ... existing columns
  "Stoch.K",           // Stochastic %K
  "Stoch.D",           // Stochastic %D
  "CCI20",             // Commodity Channel Index
];
```

#### Step 2: Update Interfaces
```typescript
// data/dashboard-data.ts
export interface TechnicalIndicators {
  // ... existing fields
  stochK?: number;
  stochD?: number;
  cci?: number;
}
```

#### Step 3: Update Mapping Function
```typescript
// data/dashboard-data.ts
case 'Stoch.K':
  result.stochK = value;
  break;
case 'Stoch.D':
  result.stochD = value;
  break;
case 'CCI20':
  result.cci = value;
  break;
```

#### Step 4: Update Dashboard Component
```typescript
// components/Dashboard.tsx
setTechnicalData({
  // ... existing mappings
  stochK: apiData.stochK ?? defaultTechnicalData.stochK,
  stochD: apiData.stochD ?? defaultTechnicalData.stochD,
  cci: apiData.cci ?? defaultTechnicalData.cci,
});
```

### 2. Adding New CopilotKit Actions

#### Step 1: Backend Action (API Route)
```typescript
// app/api/copilotkit/route.ts
{
  name: "compareStocks",
  description: "Compare multiple stocks side by side",
  parameters: [
    {
      name: "symbols",
      type: "string[]",
      description: "Array of stock symbols to compare",
      required: true,
    }
  ],
  handler: async ({symbols}: {symbols: string[]}) => {
    // Fetch data for all symbols
    const results = await Promise.all(
      symbols.map(symbol => fetchStockData([symbol]))
    );
    return {
      comparison: results.map(result => ({
        symbol: result.data[0].symbol,
        performance: result.data[0].perfYear,
        // ... other metrics
      }))
    };
  },
}
```

#### Step 2: Frontend Action (Component)
```typescript
// components/Dashboard.tsx
useCopilotAction({
  name: "compareStocks",
  available: "enabled",
  description: "Compare multiple stocks performance",
  parameters: [
    {
      name: "symbols",
      type: "string[]",
      description: "Stock symbols to compare",
      required: true,
    }
  ],
  handler: async ({symbols}) => {
    // Handle comparison logic
    return `Compared ${symbols.length} stocks`;
  },
  render: ({args, status}) => (
    <ComparisonResults symbols={args.symbols} status={status} />
  )
});
```

### 3. Adding New Chart Types

#### Step 1: Create Chart Component
```typescript
// components/ui/candlestick-chart.tsx
import { ResponsiveContainer, ComposedChart, Bar, Line } from 'recharts';

export function CandlestickChart({ data, ...props }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data}>
        {/* Candlestick implementation */}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
```

#### Step 2: Add to Dashboard
```typescript
// components/Dashboard.tsx
import { CandlestickChart } from "./ui/candlestick-chart";

// In JSX
<Card>
  <CardHeader>
    <CardTitle>Price Action</CardTitle>
  </CardHeader>
  <CardContent>
    <div className="h-60">
      <CandlestickChart data={ohlcData} />
    </div>
  </CardContent>
</Card>
```

## Styling Guidelines

### 1. Tailwind CSS Patterns

#### Responsive Design
```tsx
<div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
  {/* Responsive grid */}
</div>

<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
  {/* Responsive flexbox */}
</div>
```

#### Color-Coded Financial Data
```tsx
<span className={`text-sm ${
  value > 0 ? 'text-green-600' :
  value < 0 ? 'text-red-600' : 'text-gray-600'
}`}>
  {value > 0 ? '+' : ''}{value.toFixed(2)}%
</span>
```

#### Card Layouts
```tsx
<Card className="col-span-1 md:col-span-2">
  <CardHeader className="pb-1 pt-3">
    <CardTitle className="text-base font-medium">Title</CardTitle>
    <CardDescription className="text-xs">Description</CardDescription>
  </CardHeader>
  <CardContent className="p-3">
    {/* Chart or content */}
  </CardContent>
</Card>
```

### 2. CSS Variables

#### Custom Properties
```css
:root {
  --copilot-kit-primary-color: #3b82f6;
  --copilot-kit-background-color: white;
  /* Add custom variables for consistency */
  --dashboard-accent: #3b82f6;
  --dashboard-success: #10b981;
  --dashboard-warning: #f59e0b;
  --dashboard-error: #ef4444;
}
```

#### Dark Mode Support
```css
.dark {
  --copilot-kit-background-color: #0f172a;
  --dashboard-accent: #3b82f6;
  /* Override dark mode colors */
}
```

## Data Management

### 1. Stock Service Usage

#### Basic Usage
```typescript
import { stockService } from '../lib/stock-service';

// Fetch single stock
const result = await stockService.fetchStockData(['NASDAQ:AAPL']);

// Fetch multiple stocks
const result = await stockService.fetchStockData([
  'NASDAQ:AAPL',
  'NYSE:TSLA',
  'NASDAQ:GOOGL'
]);

// Bypass cache
const result = await stockService.fetchStockData(
  ['NASDAQ:AAPL'],
  TRADINGVIEW_COLUMNS,
  false // useCache = false
);
```

#### Error Handling
```typescript
try {
  const result = await stockService.fetchStockData(symbols);
  if (result.error) {
    console.error('API Error:', result.error);
    // Use fallback data or show error message
    return;
  }
  // Process successful result
  processStockData(result.data);
} catch (error) {
  console.error('Network Error:', error);
  // Handle network failures
}
```

### 2. Data Transformation

#### Formatting Helpers
```typescript
// lib/utils.ts
export const formatCurrency = (value: number): string => {
  if (value >= 1000000000000) {
    return `$${(value / 1000000000000).toFixed(2)}T`;
  } else if (value >= 1000000000) {
    return `$${(value / 1000000000).toFixed(2)}B`;
  } else if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(2)}M`;
  }
  return `$${value.toLocaleString()}`;
};

export const formatPercentage = (value: number): string => {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
};

export const formatVolume = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString();
};
```

## Testing Strategies

### 1. Component Testing

```typescript
// __tests__/Dashboard.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { Dashboard } from '../components/Dashboard';

// Mock the stock service
jest.mock('../lib/stock-service');

test('Dashboard displays stock data', async () => {
  render(<Dashboard />);

  await waitFor(() => {
    expect(screen.getByText('Apple Inc.')).toBeInTheDocument();
  });
});
```

### 2. API Testing

```typescript
// __tests__/api/stock-data.test.ts
import { POST } from '../app/api/stock-data/route';
import { NextRequest } from 'next/server';

test('stock-data API returns formatted data', async () => {
  const request = new NextRequest('http://localhost:3000/api/stock-data', {
    method: 'POST',
    body: JSON.stringify({ symbols: ['NASDAQ:AAPL'] })
  });

  const response = await POST(request);
  const data = await response.json();

  expect(data.totalCount).toBeGreaterThan(0);
  expect(data.data[0].symbol).toBe('NASDAQ:AAPL');
});
```

### 3. Integration Testing

```bash
# Manual testing with curl
curl -X POST http://localhost:3000/api/stock-data \
  -H "Content-Type: application/json" \
  -d '{"symbols": ["NASDAQ:AAPL"]}'

# Test CopilotKit integration
# 1. Start development server
# 2. Open browser to http://localhost:3000
# 3. Interact with AI sidebar
# 4. Verify actions work correctly
```

## Performance Optimization

### 1. Caching Strategy

```typescript
// lib/stock-service.ts
private cache = new Map<string, {
  data: any;
  timestamp: number;
  ttl: number;
}>();

// Cache management
clearCache(): void {
  this.cache.clear();
}

getCacheInfo(): Array<{key: string; age: number; ttl: number}> {
  const now = Date.now();
  return Array.from(this.cache.entries()).map(([key, value]) => ({
    key,
    age: now - value.timestamp,
    ttl: value.ttl
  }));
}
```

### 2. React Optimization

```typescript
// Memoization for expensive calculations
const trendAnalysis = useMemo(() => {
  return getTrendAnalysis(stockData, technicalData);
}, [stockData.close, technicalData.ema20, technicalData.ema50, technicalData.sma200]);

// Callback optimization
const handleRefresh = useCallback(() => {
  fetchStockData(currentSymbol, true);
}, [fetchStockData, currentSymbol]);
```

### 3. Bundle Size Optimization

```typescript
// Dynamic imports for large components
const AdvancedCharts = lazy(() => import('./AdvancedCharts'));

// Tree-shake unused Tremor components
import { AreaChart } from "@tremor/react";
// Instead of: import * as Tremor from "@tremor/react";
```

## Deployment

### 1. Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add OPENAI_API_KEY
vercel env add TAVILY_API_KEY
```

### 2. Build Optimization

```bash
# Check bundle size
pnpm build
pnpm analyze  # If you add bundle analyzer

# Verify production build
pnpm start
```

### 3. Environment Configuration

```bash
# .env.production
OPENAI_API_KEY=sk-prod-key
TAVILY_API_KEY=tvly-prod-key
NEXT_PUBLIC_API_URL=https://your-domain.com
```

## Troubleshooting

### Common Issues

1. **TradingView API Rate Limiting**
   - Solution: Implement exponential backoff
   - Use caching more aggressively
   - Consider upgrading TradingView plan

2. **CopilotKit Actions Not Working**
   - Check OpenAI API key in environment
   - Verify action parameters match expected types
   - Check browser console for errors

3. **Charts Not Rendering**
   - Ensure data is in correct format
   - Check responsive container dimensions
   - Verify Tremor chart props

4. **TypeScript Errors**
   - Run `pnpm type-check` to identify issues
   - Ensure all interfaces are properly imported
   - Check nullable fields handling

### Debug Mode

```typescript
// Enable CopilotKit debug mode
<CopilotKit
  runtimeUrl="/api/copilotkit"
  showDevConsole={true} // Enable in development
>
```

### Logging

```typescript
// Add debug logging
console.log('✅ Stock data fetched:', result);
console.warn('⚠️  Using cached data for:', symbol);
console.error('❌ API error:', error);
```

This development guide provides the foundation for efficiently working with and extending the CopilotKit Financial Dashboard.
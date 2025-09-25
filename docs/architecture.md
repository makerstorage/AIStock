# CopilotKit Financial Dashboard - System Architecture

## Overview

This is a **CopilotKit-powered financial dashboard** that provides real-time stock market analysis with an AI chat interface. The system combines Next.js, real-time financial data APIs, and AI-powered chat capabilities to create an interactive financial analysis platform.

## Technology Stack

### Core Framework
- **Next.js 15** (App Router) - React framework with server-side rendering
- **TypeScript** - Type safety and enhanced developer experience
- **Tailwind CSS v4** - Utility-first CSS framework with custom theming

### AI Integration
- **CopilotKit 1.8.13** - AI chat integration framework
  - `@copilotkit/react-core` - Core React hooks and providers
  - `@copilotkit/react-ui` - Pre-built UI components
  - `@copilotkit/runtime` - Backend runtime and actions
- **OpenAI API** - LLM provider for AI conversations
- **Tavily API** - Internet search capabilities for market research

### Data & Visualization
- **TradingView Scanner API** - Real-time stock market data
- **Tremor Charts** - Financial data visualization components
- **Recharts** - Chart library for custom visualizations

### UI Components
- **shadcn/ui** - Modern React component library
- **Radix UI** - Accessible component primitives
- **Lucide React** - Icon library

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Browser                           │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Dashboard     │  │  CopilotSidebar │  │   Chart         │ │
│  │   Component     │  │   (AI Chat)     │  │  Components     │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                    Next.js App Router                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   page.tsx      │  │   layout.tsx    │  │  API Routes     │ │
│  │  (Dashboard)    │  │ (CopilotKit)    │  │                 │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                    Backend Services                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ /api/copilotkit │  │ /api/stock-data │  │ Stock Service   │ │
│  │  (AI Actions)   │  │   (Proxy API)   │  │   (Singleton)   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                   External APIs                                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   OpenAI API    │  │ TradingView API │  │   Tavily API    │ │
│  │   (LLM Chat)    │  │  (Stock Data)   │  │ (Web Search)    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Frontend Architecture

#### **CopilotKit Integration (`app/layout.tsx`)**
```tsx
<CopilotKit runtimeUrl="/api/copilotkit" showDevConsole={false}>
  {children}
</CopilotKit>
```
- Wraps the entire application with CopilotKit context
- Provides AI capabilities to all child components
- Connects to backend runtime at `/api/copilotkit`

#### **Dashboard Component (`components/Dashboard.tsx`)**
- **State Management**: React hooks for managing stock data
  - `stockData` - Basic price and market information
  - `technicalData` - RSI, MACD, moving averages
  - `fundamentalData` - P/E, ROE, financial metrics
  - `performanceData` - Multi-timeframe returns
  - `riskData` - Beta, volatility, sector info

- **Real-time Updates**: 60-second auto-refresh interval
- **CopilotReadable**: Exposes dashboard data to AI assistant
- **Manual Controls**: Refresh button and error handling

#### **Chart Components (`components/ui/`)**
- `area-chart.tsx` - Price history visualization
- `bar-chart.tsx` - Performance and technical indicators
- `pie-chart.tsx` - Sector comparison and allocation

### 2. Backend Architecture

#### **CopilotKit Runtime (`app/api/copilotkit/route.ts`)**
Implements three core actions:

```typescript
// Internet search for market research
{
  name: "searchInternet",
  handler: async ({query}) => {
    const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });
    return await tvly.search(query, {max_results: 5});
  }
}

// Real-time stock data fetching
{
  name: "fetchStockData",
  handler: async ({symbols, columns}) => {
    // TradingView API integration
  }
}

// Technical analysis
{
  name: "analyzeStockTechnicals",
  handler: async ({symbol}) => {
    // Comprehensive technical analysis
  }
}
```

#### **Stock Service (`lib/stock-service.ts`)**
- **Singleton Pattern**: Single instance with caching
- **Cache Management**: 1-minute TTL with memory cache
- **Error Handling**: Comprehensive fallback strategies
- **API Integration**: Direct TradingView Scanner API calls

#### **Data Layer (`data/dashboard-data.ts`)**
- **TypeScript Interfaces**: Strongly typed data structures
- **Default Data**: Fallback values to prevent UI breaks
- **Mapping Functions**: TradingView API response transformation
- **Utility Functions**: Price calculations and formatting

### 3. AI Integration

#### **CopilotKit Actions**
Frontend actions that connect to backend:

1. **fetchStockData** - Updates dashboard with fresh market data
2. **refreshDashboard** - Manual refresh trigger
3. **changeStock** - Switch between different stock symbols
4. **analyzeStockTechnicals** - Perform comprehensive analysis

#### **AI Assistant Persona (`lib/prompt.ts`)**
Configured as a Financial Analyst with expertise in:
- Technical Analysis (RSI, MACD, moving averages)
- Fundamental Analysis (P/E, ROE, financial health)
- Risk Assessment (Beta, volatility, sector analysis)
- Structured response formats with actionable insights

## Data Flow

### 1. Initial Load
```
1. Dashboard mounts → fetchStockData() called
2. stockService.fetchStockData() → /api/stock-data
3. /api/stock-data → TradingView Scanner API
4. Response mapped and cached → State updated
5. UI re-renders with fresh data → CopilotReadable updated
```

### 2. AI Interaction
```
1. User sends message → CopilotSidebar
2. AI processes with dashboard context (CopilotReadable)
3. AI can trigger actions (fetchStockData, analyzeStockTechnicals)
4. Actions call backend APIs → Fresh data retrieved
5. Results displayed in chat + dashboard updated
```

### 3. Real-time Updates
```
1. setInterval(60s) → fetchStockData(forceRefresh: true)
2. Cache bypassed → Fresh API call
3. State updated → UI re-renders
4. CopilotReadable updated → AI has latest data
```

## API Integration

### TradingView Scanner API

**Endpoint**: `https://scanner.tradingview.com/global/scan`

**Request Format**:
```json
{
  "columns": ["name", "close", "RSI", "EMA20", ...],
  "range": [0, 1],
  "symbols": { "tickers": ["NASDAQ:AAPL"] }
}
```

**Supported Data Points**:
- **Basic**: Price, volume, market cap, 52-week high/low
- **Technical**: RSI, MACD, EMA/SMA, ADX, ATR
- **Fundamental**: P/E, P/B, EPS, ROE, debt ratios
- **Performance**: 1W, 1M, 6M, YTD, 1Y returns
- **Risk**: Beta, volatility, sector classification

### Caching Strategy

```typescript
// Memory cache with TTL
private cache = new Map<string, {
  data: any;
  timestamp: number;
  ttl: number;
}>();

// Cache key includes symbols + columns for precision
private getCacheKey(symbols: string[], columns: string[]): string {
  return `${symbols.sort().join(',')}:${columns.sort().join(',')}`;
}
```

## Security & Error Handling

### Environment Variables
```env
OPENAI_API_KEY=sk-...        # CopilotKit AI integration
TAVILY_API_KEY=tvly-...      # Internet search functionality
```

### Error Handling Strategy
1. **API Failures**: Fallback to cached data or default values
2. **Network Issues**: Graceful degradation with error messages
3. **Invalid Symbols**: Clear error feedback to user
4. **Rate Limiting**: Caching reduces API calls

### CORS Configuration
```typescript
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
```

## Styling & Theming

### Tailwind CSS v4 Configuration
- Custom CSS variables for consistent theming
- Light/dark mode support
- Responsive design patterns
- Custom color palettes for financial data

### CopilotKit Styling
```css
:root {
  --copilot-kit-primary-color: #3b82f6;
  --copilot-kit-background-color: white;
  --copilot-kit-border-radius: 0.5rem;
  /* ... additional variables */
}
```

## Performance Optimizations

### 1. Caching
- **Memory Cache**: 1-minute TTL for API responses
- **Singleton Pattern**: Single service instance
- **Conditional Fetching**: Skip cache on force refresh

### 2. State Management
- **Separated State**: Individual hooks for different data types
- **Optimistic Updates**: Immediate UI feedback
- **Error Boundaries**: Graceful failure handling

### 3. Bundle Optimization
- **Next.js 15**: Automatic code splitting and optimization
- **Turbopack**: Fast development builds
- **Tree Shaking**: Unused code elimination

## Development Patterns

### Component Structure
```
components/
├── Dashboard.tsx              # Main dashboard container
├── Header.tsx                 # App header
├── Footer.tsx                 # App footer
├── AssistantMessage.tsx       # Custom AI message component
├── ui/                        # Reusable UI components
│   ├── area-chart.tsx
│   ├── bar-chart.tsx
│   ├── pie-chart.tsx
│   └── card.tsx
└── generative-ui/
    └── SearchResults.tsx      # Action status component
```

### State Management Patterns
```typescript
// Separated concerns for different data types
const [stockData, setStockData] = useState<StockData>(defaultStockData);
const [technicalData, setTechnicalData] = useState<TechnicalIndicators>(defaultTechnicalData);
const [loadingState, setLoadingState] = useState<LoadingState>({...});

// Centralized data fetching with error handling
const fetchStockData = useCallback(async (symbol: string, forceRefresh: boolean) => {
  setLoadingState(prev => ({ ...prev, isLoading: true, error: null }));
  try {
    // API call logic
  } catch (error) {
    // Error handling
  }
}, [currentSymbol]);
```

## Future Enhancement Opportunities

### 1. Data Sources
- Additional financial data providers
- Real-time streaming data (WebSocket)
- Historical data with more granularity
- Options and derivatives data

### 2. Analysis Features
- Portfolio management capabilities
- Backtesting functionality
- Alert system for price/indicator thresholds
- Advanced charting with drawing tools

### 3. AI Capabilities
- Predictive modeling integration
- Sentiment analysis from news/social media
- Custom indicator creation
- Automated trading suggestions

### 4. User Experience
- User authentication and personalization
- Saved watchlists and portfolios
- Export capabilities (PDF reports)
- Mobile app with React Native

## Deployment Architecture

### Production Considerations
- **Vercel Deployment**: Optimized for Next.js applications
- **Environment Management**: Secure API key handling
- **CDN Integration**: Fast global content delivery
- **Monitoring**: Error tracking and performance monitoring

### Scaling Strategies
- **API Rate Limiting**: Implement request queuing
- **Database Integration**: Persistent user data storage
- **Caching Layer**: Redis for shared cache across instances
- **Load Balancing**: Handle increased user traffic

This architecture provides a solid foundation for a production-grade financial analysis platform while maintaining flexibility for future enhancements and scalability requirements.
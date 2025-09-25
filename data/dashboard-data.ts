// Stock market data structures for financial dashboard
export interface StockData {
  symbol: string;
  name: string;
  exchange: string;
  close: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  high52Week: number;
  low52Week: number;
}

export interface TechnicalIndicators {
  symbol: string;
  rsi: number;
  macd: number;
  macdSignal: number;
  ema20: number;
  ema50: number;
  sma200: number;
  adx: number;
  atr: number;
  relativeVolume: number;
}

export interface FundamentalData {
  symbol: string;
  peRatio: number | null;
  pbRatio: number | null;
  evEbitda: number | null;
  eps: number | null;
  netIncome: number | null;
  operatingMargin: number | null;
  debtToEquity: number | null;
  currentRatio: number | null;
  roe: number | null;
  roa: number | null;
  dividendYield: number | null;
  dividendRate: number | null;
}

export interface PerformanceData {
  symbol: string;
  perfWeek: number;
  perf1Month: number;
  perf6Month: number;
  perfYTD: number;
  perfYear: number;
}

export interface RiskData {
  symbol: string;
  beta: number;
  volatility: number;
  sector: string;
  industry: string;
}

// TradingView API column mapping
export const TRADINGVIEW_COLUMNS = [
  "name", "exchange", "close", "volume", "change", "Perf.W", "Perf.1M", "Perf.6M", "Perf.YTD", "Perf.Y",
  "price_52_week_high", "price_52_week_low", "market_cap_basic",
  "RSI", "EMA20", "EMA50", "SMA200", "MACD.macd", "MACD.signal", "ADX", "ATR", "relative_volume_10d_calc",
  "fundamental.pe_ratio", "fundamental.pb_ratio", "fundamental.ev_ebitda",
  "fundamental.eps", "fundamental.net_income", "fundamental.operating_margin",
  "fundamental.debt_to_equity", "fundamental.current_ratio", "fundamental.roe", "fundamental.roa",
  "fundamental.dividend_yield", "fundamental.dividend_rate",
  "beta_1_year", "volatility", "sector", "industry"
];

// Default/fallback stock data - Apple Inc. (AAPL)
export const defaultStockData: StockData = {
  symbol: "NASDAQ:AAPL",
  name: "Apple Inc.",
  exchange: "NASDAQ",
  close: 193.42,
  change: 2.31,
  changePercent: 1.21,
  volume: 45892341,
  marketCap: 2950000000000, // $2.95T
  high52Week: 199.62,
  low52Week: 164.08
};

export const defaultTechnicalData: TechnicalIndicators = {
  symbol: "NASDAQ:AAPL",
  rsi: 58.34,
  macd: 1.23,
  macdSignal: 0.87,
  ema20: 191.45,
  ema50: 188.23,
  sma200: 181.76,
  adx: 23.45,
  atr: 3.21,
  relativeVolume: 1.15
};

export const defaultFundamentalData: FundamentalData = {
  symbol: "NASDAQ:AAPL",
  peRatio: 28.45,
  pbRatio: 43.21,
  evEbitda: 22.34,
  eps: 6.81,
  netIncome: 101000000000, // $101B
  operatingMargin: 0.298, // 29.8%
  debtToEquity: 1.73,
  currentRatio: 0.95,
  roe: 0.526, // 52.6%
  roa: 0.221, // 22.1%
  dividendYield: 0.0044, // 0.44%
  dividendRate: 0.96
};

export const defaultPerformanceData: PerformanceData = {
  symbol: "NASDAQ:AAPL",
  perfWeek: 2.14,
  perf1Month: 8.92,
  perf6Month: 18.43,
  perfYTD: 25.67,
  perfYear: 31.24
};

export const defaultRiskData: RiskData = {
  symbol: "NASDAQ:AAPL",
  beta: 1.24,
  volatility: 0.285, // 28.5%
  sector: "Technology",
  industry: "Consumer Electronics"
};

// Dynamic data arrays (will be populated by API calls)
export let stockOverviewData: StockData[] = [defaultStockData];
export let technicalIndicatorsData: TechnicalIndicators[] = [defaultTechnicalData];
export let fundamentalData: FundamentalData[] = [defaultFundamentalData];
export let performanceData: PerformanceData[] = [defaultPerformanceData];
export let riskData: RiskData[] = [defaultRiskData];

// Function to update data from API response
export const updateStockData = (apiData: any) => {
  if (!apiData || !apiData.data || apiData.data.length === 0) {
    console.warn('No data received, using defaults');
    return;
  }

  const stockData = apiData.data[0]; // First stock in response

  // Update stock overview
  if (stockData.close !== undefined) {
    stockOverviewData[0] = {
      symbol: stockData.symbol || defaultStockData.symbol,
      name: stockData.name || defaultStockData.name,
      exchange: stockData.exchange || defaultStockData.exchange,
      close: stockData.close ?? defaultStockData.close,
      change: stockData.change ?? defaultStockData.change,
      changePercent: stockData.changePercent ?? defaultStockData.changePercent,
      volume: stockData.volume ?? defaultStockData.volume,
      marketCap: stockData.marketCap ?? defaultStockData.marketCap,
      high52Week: stockData.high52Week ?? defaultStockData.high52Week,
      low52Week: stockData.low52Week ?? defaultStockData.low52Week
    };
  }

  // Update technical indicators
  if (stockData.rsi !== undefined) {
    technicalIndicatorsData[0] = {
      symbol: stockData.symbol || defaultTechnicalData.symbol,
      rsi: stockData.rsi ?? defaultTechnicalData.rsi,
      macd: stockData.macd ?? defaultTechnicalData.macd,
      macdSignal: stockData.macdSignal ?? defaultTechnicalData.macdSignal,
      ema20: stockData.ema20 ?? defaultTechnicalData.ema20,
      ema50: stockData.ema50 ?? defaultTechnicalData.ema50,
      sma200: stockData.sma200 ?? defaultTechnicalData.sma200,
      adx: stockData.adx ?? defaultTechnicalData.adx,
      atr: stockData.atr ?? defaultTechnicalData.atr,
      relativeVolume: stockData.relativeVolume ?? defaultTechnicalData.relativeVolume
    };
  }

  // Update fundamental data
  if (stockData.peRatio !== undefined) {
    fundamentalData[0] = {
      symbol: stockData.symbol || defaultFundamentalData.symbol,
      peRatio: stockData.peRatio ?? defaultFundamentalData.peRatio,
      pbRatio: stockData.pbRatio ?? defaultFundamentalData.pbRatio,
      evEbitda: stockData.evEbitda ?? defaultFundamentalData.evEbitda,
      eps: stockData.eps ?? defaultFundamentalData.eps,
      netIncome: stockData.netIncome ?? defaultFundamentalData.netIncome,
      operatingMargin: stockData.operatingMargin ?? defaultFundamentalData.operatingMargin,
      debtToEquity: stockData.debtToEquity ?? defaultFundamentalData.debtToEquity,
      currentRatio: stockData.currentRatio ?? defaultFundamentalData.currentRatio,
      roe: stockData.roe ?? defaultFundamentalData.roe,
      roa: stockData.roa ?? defaultFundamentalData.roa,
      dividendYield: stockData.dividendYield ?? defaultFundamentalData.dividendYield,
      dividendRate: stockData.dividendRate ?? defaultFundamentalData.dividendRate
    };
  }

  // Update performance data
  if (stockData.perfWeek !== undefined) {
    performanceData[0] = {
      symbol: stockData.symbol || defaultPerformanceData.symbol,
      perfWeek: stockData.perfWeek ?? defaultPerformanceData.perfWeek,
      perf1Month: stockData.perf1Month ?? defaultPerformanceData.perf1Month,
      perf6Month: stockData.perf6Month ?? defaultPerformanceData.perf6Month,
      perfYTD: stockData.perfYTD ?? defaultPerformanceData.perfYTD,
      perfYear: stockData.perfYear ?? defaultPerformanceData.perfYear
    };
  }

  // Update risk data
  if (stockData.beta !== undefined || stockData.volatility !== undefined) {
    riskData[0] = {
      symbol: stockData.symbol || defaultRiskData.symbol,
      beta: stockData.beta ?? defaultRiskData.beta,
      volatility: stockData.volatility ?? defaultRiskData.volatility,
      sector: stockData.sector || defaultRiskData.sector,
      industry: stockData.industry || defaultRiskData.industry
    };
  }

  console.log('Stock data updated from API response');
};

// Historical price data for charting (last 12 months)
export const priceHistoryData = [
  { date: "Oct 23", price: 171.10, volume: 89234567 },
  { date: "Nov 23", price: 189.95, volume: 73451892 },
  { date: "Dec 23", price: 193.58, volume: 95123456 },
  { date: "Jan 24", price: 184.40, volume: 87234567 },
  { date: "Feb 24", price: 181.16, volume: 69876543 },
  { date: "Mar 24", price: 170.12, volume: 78234567 },
  { date: "Apr 24", price: 169.89, volume: 82345678 },
  { date: "May 24", price: 190.29, volume: 91234567 },
  { date: "Jun 24", price: 214.10, volume: 98765432 },
  { date: "Jul 24", price: 218.54, volume: 76543210 },
  { date: "Aug 24", price: 224.72, volume: 85432109 },
  { date: "Sep 24", price: 227.37, volume: 92345678 }
];

// Sector performance comparison
export const sectorComparisonData = [
  { sector: "Technology", performance: 31.24, marketCap: 15200000000000 },
  { sector: "Healthcare", performance: 18.45, marketCap: 8900000000000 },
  { sector: "Financial Services", performance: 22.67, marketCap: 9800000000000 },
  { sector: "Consumer Cyclical", performance: 15.32, marketCap: 7200000000000 },
  { sector: "Communication Services", performance: 12.89, marketCap: 6100000000000 }
];

// Top performing stocks in same sector
export const sectorPeersData = [
  { symbol: "NASDAQ:AAPL", name: "Apple Inc.", performance: 31.24, marketCap: 2950000000000 },
  { symbol: "NASDAQ:MSFT", name: "Microsoft Corp.", performance: 28.67, marketCap: 2800000000000 },
  { symbol: "NASDAQ:GOOGL", name: "Alphabet Inc.", performance: 24.31, marketCap: 2050000000000 },
  { symbol: "NASDAQ:AMZN", name: "Amazon.com Inc.", performance: 19.85, marketCap: 1650000000000 },
  { symbol: "NASDAQ:TSLA", name: "Tesla Inc.", performance: 42.15, marketCap: 850000000000 }
];

// Utility functions for TradingView API integration
export const mapTradingViewResponse = (columns: string[], data: any[]): any => {
  const result: any = {};

  columns.forEach((column, index) => {
    const value = data[index];

    // Handle different column mappings
    switch (column) {
      case 'name':
        result.name = value;
        break;
      case 'exchange':
        result.exchange = value;
        break;
      case 'close':
        result.close = value;
        break;
      case 'volume':
        result.volume = value;
        break;
      case 'change':
        result.change = value;
        break;
      case 'Perf.W':
        result.perfWeek = value;
        break;
      case 'Perf.1M':
        result.perf1Month = value;
        break;
      case 'Perf.6M':
        result.perf6Month = value;
        break;
      case 'Perf.YTD':
        result.perfYTD = value;
        break;
      case 'Perf.Y':
        result.perfYear = value;
        break;
      case 'price_52_week_high':
        result.high52Week = value;
        break;
      case 'price_52_week_low':
        result.low52Week = value;
        break;
      case 'market_cap_basic':
        result.marketCap = value;
        break;
      case 'RSI':
        result.rsi = value;
        break;
      case 'EMA20':
        result.ema20 = value;
        break;
      case 'EMA50':
        result.ema50 = value;
        break;
      case 'SMA200':
        result.sma200 = value;
        break;
      case 'MACD.macd':
        result.macd = value;
        break;
      case 'MACD.signal':
        result.macdSignal = value;
        break;
      case 'fundamental.pe_ratio':
        result.peRatio = value;
        break;
      case 'fundamental.pb_ratio':
        result.pbRatio = value;
        break;
      case 'fundamental.eps':
        result.eps = value;
        break;
      case 'fundamental.dividend_yield':
        result.dividendYield = value;
        break;
      case 'beta_1_year':
        result.beta = value;
        break;
      case 'volatility':
        result.volatility = value;
        break;
      case 'sector':
        result.sector = value;
        break;
      case 'industry':
        result.industry = value;
        break;
      default:
        result[column] = value;
    }
  });

  return result;
};

// Helper functions for stock calculations
export const getCurrentPrice = (): number => {
  return stockOverviewData[0]?.close || 0;
};

export const getDailyChange = (): number => {
  return stockOverviewData[0]?.change || 0;
};

export const getDailyChangePercent = (): string => {
  const changePercent = stockOverviewData[0]?.changePercent || 0;
  return `${changePercent > 0 ? '+' : ''}${changePercent.toFixed(2)}%`;
};

export const getMarketCap = (): string => {
  const marketCap = stockOverviewData[0]?.marketCap || 0;
  if (marketCap >= 1000000000000) {
    return `$${(marketCap / 1000000000000).toFixed(2)}T`;
  } else if (marketCap >= 1000000000) {
    return `$${(marketCap / 1000000000).toFixed(2)}B`;
  } else if (marketCap >= 1000000) {
    return `$${(marketCap / 1000000).toFixed(2)}M`;
  }
  return `$${marketCap.toLocaleString()}`;
};

export const getVolume = (): string => {
  const volume = stockOverviewData[0]?.volume || 0;
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}K`;
  }
  return volume.toLocaleString();
};

export const getPEConfig = (): { value: number | null; status: 'undervalued' | 'fair' | 'overvalued' } => {
  const peRatio = fundamentalData[0]?.peRatio || null;
  if (peRatio === null) return { value: null, status: 'fair' };

  let status: 'undervalued' | 'fair' | 'overvalued' = 'fair';
  if (peRatio < 15) status = 'undervalued';
  else if (peRatio > 30) status = 'overvalued';

  return { value: peRatio, status };
};

export const getRSIConfig = (): { value: number; status: 'oversold' | 'neutral' | 'overbought' } => {
  const rsi = technicalIndicatorsData[0]?.rsi || 50;

  let status: 'oversold' | 'neutral' | 'overbought' = 'neutral';
  if (rsi < 30) status = 'oversold';
  else if (rsi > 70) status = 'overbought';

  return { value: rsi, status };
};

export const getTrendAnalysis = (): { trend: 'bullish' | 'bearish' | 'sideways'; strength: 'weak' | 'moderate' | 'strong' } => {
  const currentPrice = getCurrentPrice();
  const ema20 = technicalIndicatorsData[0]?.ema20 || currentPrice;
  const ema50 = technicalIndicatorsData[0]?.ema50 || currentPrice;
  const sma200 = technicalIndicatorsData[0]?.sma200 || currentPrice;

  let trend: 'bullish' | 'bearish' | 'sideways' = 'sideways';
  let strength: 'weak' | 'moderate' | 'strong' = 'weak';

  if (currentPrice > ema20 && ema20 > ema50 && ema50 > sma200) {
    trend = 'bullish';
    strength = 'strong';
  } else if (currentPrice < ema20 && ema20 < ema50 && ema50 < sma200) {
    trend = 'bearish';
    strength = 'strong';
  } else if (currentPrice > sma200) {
    trend = 'bullish';
    strength = 'moderate';
  } else if (currentPrice < sma200) {
    trend = 'bearish';
    strength = 'moderate';
  }

  return { trend, strength };
};
// Stock data service for fetching real-time data from TradingView API
import { TRADINGVIEW_COLUMNS, mapTradingViewResponse } from '../data/dashboard-data';

export interface StockApiResponse {
  totalCount: number;
  data: Array<{
    symbol: string;
    [key: string]: any;
  }>;
  timestamp: string;
  error?: string;
}

export interface TechnicalAnalysisResponse {
  symbol: string;
  name: string;
  price: number;
  technicalData: any;
  analysis: {
    trend: string;
    rsiSignal: string;
    volatility: string;
    beta: string;
  };
  timestamp: string;
  error?: string;
}

export class StockService {
  private static instance: StockService;
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  private readonly CACHE_TTL = 60000; // 1 minute cache

  static getInstance(): StockService {
    if (!StockService.instance) {
      StockService.instance = new StockService();
    }
    return StockService.instance;
  }

  private getCacheKey(symbols: string[], columns: string[]): string {
    return `${symbols.sort().join(',')}:${columns.sort().join(',')}`;
  }

  private isValidCache(cacheEntry: { timestamp: number; ttl: number }): boolean {
    return Date.now() - cacheEntry.timestamp < cacheEntry.ttl;
  }

  async fetchStockData(
    symbols: string[] = ["NASDAQ:AAPL"],
    columns: string[] = TRADINGVIEW_COLUMNS,
    useCache: boolean = true
  ): Promise<StockApiResponse> {
    const cacheKey = this.getCacheKey(symbols, columns);

    // Check cache first
    if (useCache) {
      const cached = this.cache.get(cacheKey);
      if (cached && this.isValidCache(cached)) {
        return cached.data;
      }
    }

    try {
      // Call our server-side API route directly
      const response = await fetch('/api/stock-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symbols,
          columns
        })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();

      // Cache the result
      if (useCache) {
        this.cache.set(cacheKey, {
          data: result,
          timestamp: Date.now(),
          ttl: this.CACHE_TTL
        });
      }

      return result;
    } catch (error) {
      console.error('Error fetching stock data:', error);
      return {
        totalCount: 0,
        data: [],
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async analyzeStockTechnicals(
    symbol: string,
    useCache: boolean = true
  ): Promise<TechnicalAnalysisResponse> {
    const cacheKey = `technical:${symbol}`;

    // Check cache first
    if (useCache) {
      const cached = this.cache.get(cacheKey);
      if (cached && this.isValidCache(cached)) {
        return cached.data;
      }
    }

    try {
      const response = await fetch('/api/copilotkit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [{
            role: 'user',
            content: JSON.stringify({
              action: 'analyzeStockTechnicals',
              parameters: { symbol }
            })
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Technical analysis request failed: ${response.status}`);
      }

      const result = await response.json();

      // Cache the result
      if (useCache) {
        this.cache.set(cacheKey, {
          data: result,
          timestamp: Date.now(),
          ttl: this.CACHE_TTL
        });
      }

      return result;
    } catch (error) {
      console.error('Error analyzing stock technicals:', error);
      return {
        symbol,
        name: 'Unknown',
        price: 0,
        technicalData: {},
        analysis: {
          trend: 'Unknown',
          rsiSignal: 'Unknown',
          volatility: 'N/A',
          beta: 'N/A'
        },
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  // Get stock data with comprehensive error handling and fallback
  async getStockDataWithFallback(
    symbols: string[] = ["NASDAQ:AAPL"],
    columns: string[] = TRADINGVIEW_COLUMNS
  ): Promise<StockApiResponse> {
    try {
      // Primary method: use our API route
      const result = await this.fetchStockData(symbols, columns, true);

      if (result.error) {
        console.warn('Primary fetch failed, attempting without cache:', result.error);
        // Retry without cache
        return await this.fetchStockData(symbols, columns, false);
      }

      return result;
    } catch (error) {
      console.error('All fetch methods failed:', error);

      // Return fallback response
      return {
        totalCount: 0,
        data: [],
        timestamp: new Date().toISOString(),
        error: 'Unable to fetch stock data. Please try again later.'
      };
    }
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheInfo(): Array<{ key: string; age: number; ttl: number }> {
    const now = Date.now();
    return Array.from(this.cache.entries()).map(([key, value]) => ({
      key,
      age: now - value.timestamp,
      ttl: value.ttl
    }));
  }
}

// Singleton instance
export const stockService = StockService.getInstance();
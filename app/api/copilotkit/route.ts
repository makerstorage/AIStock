import {
  CopilotRuntime,
  OpenAIAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from '@copilotkit/runtime';
import { tavily } from '@tavily/core';
import { NextRequest } from 'next/server';
import { TRADINGVIEW_COLUMNS, mapTradingViewResponse } from '../../../data/dashboard-data';

const serviceAdapter = new OpenAIAdapter({});
const runtime = new CopilotRuntime({
  actions: () => {
    return [
      {
        name: "searchInternet",
        description: "Searches the internet for information.",
        parameters: [
          {
            name: "query",
            type: "string",
            description: "The query to search the internet for.",
            required: true,
          },
        ],
        handler: async ({query}: {query: string}) => {
          // can safely reference sensitive information like environment variables
          const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });
          return await tvly.search(query, {max_results: 5});
        },
      },
      {
        name: "fetchStockData",
        description: "Fetches real-time stock data from TradingView Scanner API including technical indicators, fundamentals, and performance metrics.",
        parameters: [
          {
            name: "symbols",
            type: "string[]",
            description: "Array of stock symbols to fetch data for (e.g., ['NASDAQ:AAPL', 'NYSE:TSLA']). Default is NASDAQ:AAPL if not specified.",
            required: false,
          },
          {
            name: "columns",
            type: "string[]",
            description: "Specific data columns to fetch. Uses comprehensive default set if not specified including price, volume, technicals, and fundamentals.",
            required: false,
          }
        ],
        handler: async ({symbols = ["NASDAQ:AAPL"], columns = TRADINGVIEW_COLUMNS}: {symbols?: string[], columns?: string[]}) => {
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

            if (!response.ok) {
              throw new Error(`TradingView API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();

            // Map the response data using our utility function
            const mappedData = data.data?.map((item: any) => ({
              symbol: item.s,
              ...mapTradingViewResponse(columns, item.d)
            })) || [];

            return {
              totalCount: data.totalCount || 0,
              data: mappedData,
              timestamp: new Date().toISOString(),
              columns: columns
            };

          } catch (error) {
            console.error('Error fetching stock data:', error);
            return {
              error: `Failed to fetch stock data: ${error instanceof Error ? error.message : 'Unknown error'}`,
              timestamp: new Date().toISOString()
            };
          }
        },
      },
      {
        name: "analyzeStockTechnicals",
        description: "Analyzes technical indicators for a stock including RSI, MACD, moving averages, and trend analysis.",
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

            const requestBody = {
              columns: technicalColumns,
              range: [0, 1],
              symbols: { tickers: [symbol] }
            };

            const response = await fetch('https://scanner.tradingview.com/global/scan', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
              },
              body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
              throw new Error(`TradingView API error: ${response.status}`);
            }

            const data = await response.json();

            if (!data.data || data.data.length === 0) {
              return { error: `No data found for symbol: ${symbol}` };
            }

            const stockData = mapTradingViewResponse(technicalColumns, data.data[0].d);

            // Generate technical analysis insights
            const rsi = stockData.rsi || 50;
            const currentPrice = stockData.close || 0;
            const ema20 = stockData.ema20 || currentPrice;
            const ema50 = stockData.ema50 || currentPrice;
            const sma200 = stockData.sma200 || currentPrice;

            let trendAnalysis = 'Neutral';
            let rsiSignal = 'Neutral';

            if (rsi < 30) rsiSignal = 'Oversold (Potential Buy)';
            else if (rsi > 70) rsiSignal = 'Overbought (Potential Sell)';

            if (currentPrice > ema20 && ema20 > ema50 && ema50 > sma200) {
              trendAnalysis = 'Strong Bullish';
            } else if (currentPrice < ema20 && ema20 < ema50 && ema50 < sma200) {
              trendAnalysis = 'Strong Bearish';
            } else if (currentPrice > sma200) {
              trendAnalysis = 'Bullish';
            } else if (currentPrice < sma200) {
              trendAnalysis = 'Bearish';
            }

            return {
              symbol,
              name: stockData.name,
              price: currentPrice,
              technicalData: stockData,
              analysis: {
                trend: trendAnalysis,
                rsiSignal,
                volatility: stockData.volatility ? `${(stockData.volatility * 100).toFixed(1)}%` : 'N/A',
                beta: stockData.beta || 'N/A'
              },
              timestamp: new Date().toISOString()
            };

          } catch (error) {
            console.error('Error analyzing stock technicals:', error);
            return {
              error: `Failed to analyze technicals: ${error instanceof Error ? error.message : 'Unknown error'}`,
              symbol,
              timestamp: new Date().toISOString()
            };
          }
        },
      }
    ]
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
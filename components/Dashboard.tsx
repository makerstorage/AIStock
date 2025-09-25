"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";
import { AreaChart } from "./ui/area-chart";
import { BarChart } from "./ui/bar-chart";
import { DonutChart } from "./ui/pie-chart";
import { SearchResults } from "./generative-ui/SearchResults";
import { stockService } from "../lib/stock-service";
import {
  StockData,
  TechnicalIndicators,
  FundamentalData,
  PerformanceData,
  RiskData,
  defaultStockData,
  defaultTechnicalData,
  defaultFundamentalData,
  defaultPerformanceData,
  defaultRiskData,
  updateStockData,
  priceHistoryData,
  sectorComparisonData,
  sectorPeersData,
  TRADINGVIEW_COLUMNS
} from "../data/dashboard-data";

interface LoadingState {
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

export function Dashboard() {
  // State management
  const [stockData, setStockData] = useState<StockData>(defaultStockData);
  const [technicalData, setTechnicalData] = useState<TechnicalIndicators>(defaultTechnicalData);
  const [fundamentalData, setFundamentalData] = useState<FundamentalData>(defaultFundamentalData);
  const [performanceData, setPerformanceData] = useState<PerformanceData>(defaultPerformanceData);
  const [riskData, setRiskData] = useState<RiskData>(defaultRiskData);
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: true,
    error: null,
    lastUpdated: null
  });

  // Current symbol being displayed
  const [currentSymbol, setCurrentSymbol] = useState("BIST:THYAO");

  // Data fetching function
  const fetchStockData = useCallback(async (symbol: string = currentSymbol, forceRefresh: boolean = false) => {
    setLoadingState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await stockService.fetchStockData([symbol], TRADINGVIEW_COLUMNS, !forceRefresh);

      if (response.error) {
        throw new Error(response.error);
      }

      if (response.data && response.data.length > 0) {
        const apiData = response.data[0];

        // Update individual state objects
        setStockData({
          symbol: apiData.symbol || symbol,
          name: apiData.name || symbol.split(':')[1],
          exchange: apiData.exchange || symbol.split(':')[0],
          close: apiData.close ?? defaultStockData.close,
          change: apiData.change ?? 0,
          changePercent: apiData.changePercent ?? 0,
          volume: apiData.volume ?? defaultStockData.volume,
          marketCap: apiData.marketCap ?? defaultStockData.marketCap,
          high52Week: apiData.high52Week ?? defaultStockData.high52Week,
          low52Week: apiData.low52Week ?? defaultStockData.low52Week
        });

        setTechnicalData({
          symbol: apiData.symbol || symbol,
          rsi: apiData.rsi ?? defaultTechnicalData.rsi,
          macd: apiData.macd ?? defaultTechnicalData.macd,
          macdSignal: apiData.macdSignal ?? defaultTechnicalData.macdSignal,
          ema20: apiData.ema20 ?? defaultTechnicalData.ema20,
          ema50: apiData.ema50 ?? defaultTechnicalData.ema50,
          sma200: apiData.sma200 ?? defaultTechnicalData.sma200,
          adx: apiData.adx ?? defaultTechnicalData.adx,
          atr: apiData.atr ?? defaultTechnicalData.atr,
          relativeVolume: apiData.relativeVolume ?? defaultTechnicalData.relativeVolume
        });

        setFundamentalData({
          symbol: apiData.symbol || symbol,
          peRatio: apiData.peRatio ?? defaultFundamentalData.peRatio,
          pbRatio: apiData.pbRatio ?? defaultFundamentalData.pbRatio,
          evEbitda: apiData.evEbitda ?? defaultFundamentalData.evEbitda,
          eps: apiData.eps ?? defaultFundamentalData.eps,
          netIncome: apiData.netIncome ?? defaultFundamentalData.netIncome,
          operatingMargin: apiData.operatingMargin ?? defaultFundamentalData.operatingMargin,
          debtToEquity: apiData.debtToEquity ?? defaultFundamentalData.debtToEquity,
          currentRatio: apiData.currentRatio ?? defaultFundamentalData.currentRatio,
          roe: apiData.roe ?? defaultFundamentalData.roe,
          roa: apiData.roa ?? defaultFundamentalData.roa,
          dividendYield: apiData.dividendYield ?? defaultFundamentalData.dividendYield,
          dividendRate: apiData.dividendRate ?? defaultFundamentalData.dividendRate
        });

        setPerformanceData({
          symbol: apiData.symbol || symbol,
          perfWeek: apiData.perfWeek ?? defaultPerformanceData.perfWeek,
          perf1Month: apiData.perf1Month ?? defaultPerformanceData.perf1Month,
          perf6Month: apiData.perf6Month ?? defaultPerformanceData.perf6Month,
          perfYTD: apiData.perfYTD ?? defaultPerformanceData.perfYTD,
          perfYear: apiData.perfYear ?? defaultPerformanceData.perfYear
        });

        setRiskData({
          symbol: apiData.symbol || symbol,
          beta: apiData.beta ?? defaultRiskData.beta,
          volatility: apiData.volatility ?? defaultRiskData.volatility,
          sector: apiData.sector || defaultRiskData.sector,
          industry: apiData.industry || defaultRiskData.industry
        });

        // Update global data as well for backward compatibility
        updateStockData({ data: [apiData] });

        setLoadingState({
          isLoading: false,
          error: null,
          lastUpdated: new Date()
        });

        console.log(`✅ Successfully fetched data for ${symbol}`, apiData);
      } else {
        throw new Error('No data returned from API');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch stock data';
      console.error('❌ Error fetching stock data:', errorMessage);

      setLoadingState({
        isLoading: false,
        error: errorMessage,
        lastUpdated: null
      });
    }
  }, [currentSymbol]);

  // Fetch data on component mount and set up auto-refresh
  useEffect(() => {
    fetchStockData();

    // Set up auto-refresh every 60 seconds
    const intervalId = setInterval(() => {
      fetchStockData(currentSymbol, true);
    }, 60000);

    return () => clearInterval(intervalId);
  }, [fetchStockData, currentSymbol]);

  // Manual refresh function
  const handleRefresh = useCallback(() => {
    fetchStockData(currentSymbol, true);
  }, [fetchStockData, currentSymbol]);

  // Change symbol function
  const changeSymbol = useCallback((newSymbol: string) => {
    setCurrentSymbol(newSymbol);
    fetchStockData(newSymbol, true);
  }, [fetchStockData]);

  // Calculate derived metrics
  const dailyChange = stockData.change;
  const dailyChangePercent = `${stockData.changePercent > 0 ? '+' : ''}${stockData.changePercent.toFixed(2)}%`;
  const marketCap = stockData.marketCap >= 1000000000000
    ? `$${(stockData.marketCap / 1000000000000).toFixed(2)}T`
    : stockData.marketCap >= 1000000000
    ? `$${(stockData.marketCap / 1000000000).toFixed(2)}B`
    : `$${(stockData.marketCap / 1000000).toFixed(2)}M`;
  const volume = stockData.volume >= 1000000
    ? `${(stockData.volume / 1000000).toFixed(1)}M`
    : `${(stockData.volume / 1000).toFixed(1)}K`;

  // Technical analysis
  const rsiStatus = technicalData.rsi < 30 ? 'oversold' : technicalData.rsi > 70 ? 'overbought' : 'neutral';
  const peStatus = (fundamentalData.peRatio ?? 0) < 15 ? 'undervalued' : (fundamentalData.peRatio ?? 0) > 30 ? 'overvalued' : 'fair';

  const getTrendAnalysis = () => {
    const price = stockData.close;
    const { ema20, ema50, sma200 } = technicalData;

    if (price > ema20 && ema20 > ema50 && ema50 > sma200) {
      return { trend: 'bullish', strength: 'strong' };
    } else if (price < ema20 && ema20 < ema50 && ema50 < sma200) {
      return { trend: 'bearish', strength: 'strong' };
    } else if (price > sma200) {
      return { trend: 'bullish', strength: 'moderate' };
    } else if (price < sma200) {
      return { trend: 'bearish', strength: 'moderate' };
    }
    return { trend: 'sideways', strength: 'weak' };
  };

  const trendAnalysis = getTrendAnalysis();

  // Make real-time stock data available to the Copilot
  useCopilotReadable({
    description: `Real-time stock market dashboard data for ${stockData.name} (${stockData.symbol}) - Last updated: ${loadingState.lastUpdated?.toLocaleTimeString() || 'Loading...'}`,
    value: {
      stockOverview: {
        symbol: stockData.symbol,
        name: stockData.name,
        currentPrice: stockData.close,
        dailyChange: dailyChange,
        dailyChangePercent: dailyChangePercent,
        marketCap: marketCap,
        volume: volume,
        high52Week: stockData.high52Week,
        low52Week: stockData.low52Week,
        lastUpdated: loadingState.lastUpdated?.toISOString()
      },
      technicalAnalysis: {
        rsi: technicalData.rsi,
        rsiStatus: rsiStatus,
        macd: technicalData.macd,
        macdSignal: technicalData.macdSignal,
        ema20: technicalData.ema20,
        ema50: technicalData.ema50,
        sma200: technicalData.sma200,
        trendAnalysis: trendAnalysis,
        adx: technicalData.adx,
        atr: technicalData.atr,
        relativeVolume: technicalData.relativeVolume
      },
      fundamentalAnalysis: {
        peRatio: fundamentalData.peRatio,
        peStatus: peStatus,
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

  // Real-time stock data fetching action
  useCopilotAction({
    name: "fetchStockData",
    available: "enabled",
    description: "Fetches real-time stock data from TradingView Scanner API and updates the dashboard.",
    parameters: [
      {
        name: "symbols",
        type: "string[]",
        description: "Array of stock symbols to fetch (e.g., ['NASDAQ:AAPL', 'NYSE:TSLA']). Will update dashboard with first symbol.",
        required: false,
      }
    ],
    handler: async ({symbols = [currentSymbol]}) => {
      const symbol = symbols[0] || currentSymbol;
      await fetchStockData(symbol, true);
      return `Successfully fetched fresh data for ${symbol}. Dashboard updated with latest market information.`;
    },
    render: ({args, status}) => {
      return <SearchResults query={`Fetching real-time data for ${args.symbols?.join(', ') || currentSymbol}`} status={status} />;
    }
  });

  // Manual refresh action
  useCopilotAction({
    name: "refreshDashboard",
    available: "enabled",
    description: "Manually refreshes the dashboard with the latest stock market data.",
    parameters: [],
    handler: async () => {
      await fetchStockData(currentSymbol, true);
      return `Dashboard refreshed with latest data for ${currentSymbol}`;
    },
    render: ({status}) => {
      return <SearchResults query={`Refreshing dashboard for ${currentSymbol}`} status={status} />;
    }
  });

  // Change stock symbol action
  useCopilotAction({
    name: "changeStock",
    available: "enabled",
    description: "Changes the stock being displayed on the dashboard to a new symbol.",
    parameters: [
      {
        name: "symbol",
        type: "string",
        description: "Stock symbol to display (e.g., 'NASDAQ:AAPL', 'NYSE:TSLA')",
        required: true,
      }
    ],
    handler: async ({symbol}) => {
      changeSymbol(symbol);
      return `Changed dashboard to display ${symbol}. Fetching latest data...`;
    },
    render: ({args, status}) => {
      return <SearchResults query={`Changing to ${args.symbol}`} status={status} />;
    }
  });

  // Technical analysis action
  useCopilotAction({
    name: "analyzeStockTechnicals",
    available: "enabled",
    description: "Performs comprehensive technical analysis on the current or specified stock.",
    parameters: [
      {
        name: "symbol",
        type: "string",
        description: "Stock symbol to analyze (defaults to current dashboard stock)",
        required: false,
      }
    ],
    handler: async ({symbol = currentSymbol}) => {
      const analysis = getTrendAnalysis();
      return {
        symbol,
        price: stockData.close,
        rsi: technicalData.rsi,
        rsiStatus,
        trend: analysis.trend,
        strength: analysis.strength,
        movingAverages: {
          ema20: technicalData.ema20,
          ema50: technicalData.ema50,
          sma200: technicalData.sma200
        },
        analysis: `${stockData.name} shows ${analysis.trend} trend with ${analysis.strength} strength. RSI at ${technicalData.rsi.toFixed(1)} indicates ${rsiStatus} conditions.`
      };
    },
    render: ({args, status}) => {
      return <SearchResults query={`Analyzing ${args.symbol || currentSymbol} technical indicators`} status={status} />;
    }
  });

  // Color palettes
  const colors = {
    priceChart: ["#3b82f6", "#64748b"],
    performance: ["#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"],
    technicals: ["#6366f1", "#8b5cf6", "#ec4899"],
    sectors: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
  };

  // Performance chart data
  const performanceChartData = [
    { period: "1 Week", performance: performanceData.perfWeek },
    { period: "1 Month", performance: performanceData.perf1Month },
    { period: "6 Months", performance: performanceData.perf6Month },
    { period: "YTD", performance: performanceData.perfYTD },
    { period: "1 Year", performance: performanceData.perfYear }
  ];

  // Technical chart data
  const technicalChartData = [
    { indicator: "RSI", value: technicalData.rsi, benchmark: 50 },
    { indicator: "ADX", value: technicalData.adx, benchmark: 25 }
  ];

  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 w-full">
      {/* Header with refresh controls */}
      <div className="col-span-1 md:col-span-2 lg:col-span-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold">{stockData.name} ({stockData.symbol})</h1>
            <p className="text-sm text-gray-500">
              {loadingState.lastUpdated
                ? `Last updated: ${loadingState.lastUpdated.toLocaleTimeString()}`
                : loadingState.isLoading
                ? "Loading..."
                : "No data"}
              {loadingState.error && (
                <span className="text-red-500 ml-2">• {loadingState.error}</span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRefresh}
              disabled={loadingState.isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loadingState.isLoading ? "Updating..." : "Refresh"}
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="col-span-1 md:col-span-2 lg:col-span-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">Current Price</p>
            <p className="text-xl font-semibold text-gray-900">${stockData.close.toFixed(2)}</p>
            <p className={`text-sm ${dailyChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {dailyChange >= 0 ? '+' : ''}${dailyChange.toFixed(2)} ({dailyChangePercent})
            </p>
          </div>
          <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">Market Cap</p>
            <p className="text-xl font-semibold text-gray-900">{marketCap}</p>
          </div>
          <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">Volume</p>
            <p className="text-xl font-semibold text-gray-900">{volume}</p>
          </div>
          <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">P/E Ratio</p>
            <p className={`text-xl font-semibold ${
              peStatus === 'undervalued' ? 'text-green-600' :
              peStatus === 'overvalued' ? 'text-red-600' : 'text-gray-900'
            }`}>
              {fundamentalData.peRatio ? fundamentalData.peRatio.toFixed(2) : 'N/A'}
            </p>
          </div>
          <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">RSI (14)</p>
            <p className={`text-xl font-semibold ${
              rsiStatus === 'oversold' ? 'text-green-600' :
              rsiStatus === 'overbought' ? 'text-red-600' : 'text-gray-900'
            }`}>
              {technicalData.rsi.toFixed(1)}
            </p>
          </div>
          <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">Beta</p>
            <p className="text-xl font-semibold text-gray-900">{riskData.beta?.toFixed(2) || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Price History Chart */}
      <Card className="col-span-1 md:col-span-2 lg:col-span-4">
        <CardHeader className="pb-1 pt-3">
          <CardTitle className="text-base font-medium">Price History (12 Months)</CardTitle>
          <CardDescription className="text-xs">
            {stockData.name} ({stockData.symbol}) - Trend: {trendAnalysis.trend} ({trendAnalysis.strength})
          </CardDescription>
        </CardHeader>
        <CardContent className="p-3">
          <div className="h-60">
            <AreaChart
              data={priceHistoryData}
              index="date"
              categories={["price"]}
              colors={colors.priceChart}
              valueFormatter={(value) => `$${value.toFixed(2)}`}
              showLegend={false}
              showGrid={true}
              showXAxis={true}
              showYAxis={true}
            />
          </div>
        </CardContent>
      </Card>

      {/* Performance Analysis */}
      <Card className="col-span-1 md:col-span-1 lg:col-span-2">
        <CardHeader className="pb-1 pt-3">
          <CardTitle className="text-base font-medium">Performance Analysis</CardTitle>
          <CardDescription className="text-xs">Multi-timeframe returns</CardDescription>
        </CardHeader>
        <CardContent className="p-3">
          <div className="h-60">
            <BarChart
              data={performanceChartData}
              index="period"
              categories={["performance"]}
              colors={colors.performance}
              valueFormatter={(value) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`}
              showLegend={false}
              showGrid={true}
              layout="horizontal"
            />
          </div>
        </CardContent>
      </Card>

      {/* Technical Indicators */}
      <Card className="col-span-1 md:col-span-1 lg:col-span-2">
        <CardHeader className="pb-1 pt-3">
          <CardTitle className="text-base font-medium">Technical Indicators</CardTitle>
          <CardDescription className="text-xs">RSI: {rsiStatus} | Trend: {trendAnalysis.trend}</CardDescription>
        </CardHeader>
        <CardContent className="p-3">
          <div className="h-60">
            <BarChart
              data={technicalChartData}
              index="indicator"
              categories={["value"]}
              colors={colors.technicals}
              valueFormatter={(value) => value.toFixed(1)}
              showLegend={false}
              showGrid={true}
              layout="horizontal"
            />
          </div>
        </CardContent>
      </Card>

      {/* Sector Comparison */}
      <Card className="col-span-1 md:col-span-1 lg:col-span-2">
        <CardHeader className="pb-1 pt-3">
          <CardTitle className="text-base font-medium">Sector Performance</CardTitle>
          <CardDescription className="text-xs">YTD performance by sector</CardDescription>
        </CardHeader>
        <CardContent className="p-3">
          <div className="h-60">
            <DonutChart
              data={sectorComparisonData}
              category="performance"
              index="sector"
              valueFormatter={(value) => `${value.toFixed(1)}%`}
              colors={colors.sectors}
              centerText="Sectors"
              paddingAngle={2}
              showLabel={false}
              showLegend={true}
              innerRadius={45}
              outerRadius="90%"
            />
          </div>
        </CardContent>
      </Card>

      {/* Peer Comparison */}
      <Card className="col-span-1 md:col-span-1 lg:col-span-2">
        <CardHeader className="pb-1 pt-3">
          <CardTitle className="text-base font-medium">Peer Comparison</CardTitle>
          <CardDescription className="text-xs">YTD performance vs sector peers</CardDescription>
        </CardHeader>
        <CardContent className="p-3">
          <div className="h-60">
            <BarChart
              data={sectorPeersData}
              index="name"
              categories={["performance"]}
              colors={colors.performance}
              valueFormatter={(value) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`}
              showLegend={false}
              showGrid={true}
              layout="horizontal"
            />
          </div>
        </CardContent>
      </Card>

      {/* Fundamental Metrics */}
      <div className="col-span-1 md:col-span-2 lg:col-span-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="p-3">
            <CardHeader className="pb-1 pt-0">
              <CardTitle className="text-sm font-medium">Valuation</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>P/E Ratio:</span>
                  <span className={
                    peStatus === 'undervalued' ? 'text-green-600' :
                    peStatus === 'overvalued' ? 'text-red-600' : ''
                  }>
                    {fundamentalData.peRatio?.toFixed(2) || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>P/B Ratio:</span>
                  <span>{fundamentalData.pbRatio?.toFixed(2) || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>EV/EBITDA:</span>
                  <span>{fundamentalData.evEbitda?.toFixed(2) || 'N/A'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="p-3">
            <CardHeader className="pb-1 pt-0">
              <CardTitle className="text-sm font-medium">Profitability</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>EPS:</span>
                  <span>{fundamentalData.eps?.toFixed(2) || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>ROE:</span>
                  <span>{fundamentalData.roe ? `${(fundamentalData.roe * 100).toFixed(1)}%` : 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>ROA:</span>
                  <span>{fundamentalData.roa ? `${(fundamentalData.roa * 100).toFixed(1)}%` : 'N/A'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="p-3">
            <CardHeader className="pb-1 pt-0">
              <CardTitle className="text-sm font-medium">Financial Health</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Debt/Equity:</span>
                  <span>{fundamentalData.debtToEquity?.toFixed(2) || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Current Ratio:</span>
                  <span>{fundamentalData.currentRatio?.toFixed(2) || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Dividend Yield:</span>
                  <span>{fundamentalData.dividendYield ? `${(fundamentalData.dividendYield * 100).toFixed(2)}%` : 'N/A'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="p-3">
            <CardHeader className="pb-1 pt-0">
              <CardTitle className="text-sm font-medium">Risk Metrics</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Beta:</span>
                  <span>{riskData.beta?.toFixed(2) || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Volatility:</span>
                  <span>{riskData.volatility ? `${(riskData.volatility * 100).toFixed(1)}%` : 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sector:</span>
                  <span className="truncate">{riskData.sector || 'N/A'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
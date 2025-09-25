import { NextRequest, NextResponse } from 'next/server';
import { TRADINGVIEW_COLUMNS, mapTradingViewResponse } from '../../../data/dashboard-data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbols = ["NASDAQ:AAPL"], columns = TRADINGVIEW_COLUMNS } = body;

    // Validate input
    if (!Array.isArray(symbols) || symbols.length === 0) {
      return NextResponse.json(
        { error: 'Invalid symbols array' },
        { status: 400 }
      );
    }

    // Prepare TradingView API request
    const requestBody = {
      columns: columns,
      range: [0, symbols.length],
      symbols: { tickers: symbols }
    };

    // Call TradingView API
    const response = await fetch('https://scanner.tradingview.com/global/scan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      console.error('TradingView API error:', response.status, response.statusText);
      throw new Error(`TradingView API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Map the response data using our utility function
    const mappedData = data.data?.map((item: any) => ({
      symbol: item.s,
      ...mapTradingViewResponse(columns, item.d)
    })) || [];

    // Return structured response
    return NextResponse.json({
      totalCount: data.totalCount || 0,
      data: mappedData,
      timestamp: new Date().toISOString(),
      columns: columns
    });

  } catch (error) {
    console.error('Stock data API error:', error);

    // Return error response with fallback data
    return NextResponse.json({
      totalCount: 0,
      data: [],
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Failed to fetch stock data'
    }, { status: 500 });
  }
}

// Handle preflight requests for CORS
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
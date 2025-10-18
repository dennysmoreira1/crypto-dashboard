import axios from 'axios';
import type { KpiStats } from '../types';

// Simple public endpoint for 24h ticker stats
// Docs: https://binance-docs.github.io/apidocs/spot/en/#24hr-ticker-price-change-statistics
export async function fetch24hStats(symbol: string): Promise<KpiStats> {
    const { data } = await axios.get(
        'https://api.binance.com/api/v3/ticker/24hr',
        { params: { symbol } },
    );
    return {
        symbol: data.symbol,
        lastPrice: Number(data.lastPrice),
        priceChangePercent24h: Number(data.priceChangePercent),
        volume24h: Number(data.volume),
    };
}

export async function fetch24hStatsMany(symbols: string[]): Promise<KpiStats[]> {
    return await Promise.all(symbols.map((s) => fetch24hStats(s)));
}




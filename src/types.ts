export interface Trade {
    tradeId: number;
    price: number;
    quantity: number;
    tradeTime: number; // ms
    isBuyerMaker: boolean; // true = sell, false = buy from taker perspective
}

export interface KpiStats {
    symbol: string;
    lastPrice: number;
    priceChangePercent24h: number;
    volume24h: number;
}

export interface PricePoint {
    time: number; // ms
    price: number;
}




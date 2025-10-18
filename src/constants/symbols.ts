// Minimal list of supported symbols and their human-readable names
export const SUPPORTED_SYMBOLS = [
    'BTCUSDT',
    'ETHUSDT',
    'BNBUSDT',
    'ADAUSDT',
    'SOLUSDT',
] as const;

export type SupportedSymbol = typeof SUPPORTED_SYMBOLS[number];

const SYMBOL_NAME_MAP: Record<SupportedSymbol, string> = {
    BTCUSDT: 'Bitcoin',
    ETHUSDT: 'Ethereum',
    BNBUSDT: 'BNB',
    ADAUSDT: 'Cardano',
    SOLUSDT: 'Solana',
};

export function getSymbolDisplayName(symbol: string): string {
    return (SYMBOL_NAME_MAP as Record<string, string>)[symbol] || symbol;
}



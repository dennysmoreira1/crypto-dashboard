import { useEffect, useRef, useState } from 'react';
import { BinanceRealtimeClient } from '../services/realtime';
import type { PricePoint } from '../types';

export function useRealtimePrice(symbol: string) {
    const [points, setPoints] = useState<PricePoint[]>([]);
    const [lastPrice, setLastPrice] = useState<number | null>(null);
    const clientRef = useRef<BinanceRealtimeClient | null>(null);

    useEffect(() => {
        // Reset state so the chart reflects only the selected symbol
        setPoints([]);
        setLastPrice(null);

        function handle(msg: any) {
            // miniTicker fields: c=lastPrice, E=eventTime
            const price = Number(msg.c);
            const time = Number(msg.E);
            if (!Number.isFinite(price) || !Number.isFinite(time)) return;
            setLastPrice(price);
            setPoints((prev) => {
                const next = [...prev, { time, price }];
                // keep last 300 points (~5 min if 1s updates)
                return next.slice(-300);
            });
        }

        clientRef.current?.disconnect();
        const client = new BinanceRealtimeClient(symbol, handle);
        clientRef.current = client;
        client.connect();
        return () => client.disconnect();
    }, [symbol]);

    return { points, lastPrice } as const;
}




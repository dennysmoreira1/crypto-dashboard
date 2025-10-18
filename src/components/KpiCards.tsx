import { useEffect, useState } from 'react';
import { fetch24hStats } from '../services/api';
import type { KpiStats } from '../types';

interface Props {
    symbol: string;
}

export function KpiCards({ symbol }: Props) {
    const [kpi, setKpi] = useState<KpiStats | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        fetch24hStats(symbol)
            .then((data) => {
                if (!cancelled) setKpi(data);
            })
            .catch((err) => {
                if (!cancelled) setError(String(err));
            });
        const id = window.setInterval(() => {
            fetch24hStats(symbol).then((data) => !cancelled && setKpi(data)).catch(() => { });
        }, 60_000);
        return () => {
            cancelled = true;
            window.clearInterval(id);
        };
    }, [symbol]);

    if (error) return <div style={{ color: 'tomato' }}>Error: {error}</div>;
    if (!kpi) return <div>Cargando KPIs...</div>;

    const changeColor = kpi.priceChangePercent24h >= 0 ? '#16a34a' : '#dc2626';

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
            <Card title="Último precio">
                <strong>{kpi.lastPrice.toFixed(2)}</strong>
            </Card>
            <Card title="Cambio 24h">
                <strong style={{ color: changeColor }}>{kpi.priceChangePercent24h.toFixed(2)}%</strong>
            </Card>
            <Card title="Volumen 24h">
                <strong>{Intl.NumberFormat().format(kpi.volume24h)}</strong>
            </Card>
            <Card title="Símbolo">
                <strong>{kpi.symbol}</strong>
            </Card>
        </div>
    );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--card-border)',
            borderRadius: 8,
            padding: 12,
        }}>
            <div style={{ fontSize: 12, opacity: 0.8 }}>{title}</div>
            <div style={{ fontSize: 20 }}>{children}</div>
        </div>
    );
}

export default KpiCards;






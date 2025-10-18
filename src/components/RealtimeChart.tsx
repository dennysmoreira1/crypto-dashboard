import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useRealtimePrice } from '../hooks/useRealtimePrice';
import { getSymbolDisplayName } from '../constants/symbols';

interface Props {
    symbol: string;
}

export function RealtimeChart({ symbol }: Props) {
    const { points, lastPrice } = useRealtimePrice(symbol);

    return (
        <div style={{ height: 280, background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 8, padding: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontWeight: 600 }}>Precio en tiempo real {getSymbolDisplayName(symbol)} ({symbol})</div>
                <div style={{ opacity: 0.8 }}>{lastPrice ? lastPrice.toFixed(2) : '—'}</div>
            </div>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={points.map(p => ({ time: new Date(p.time).toLocaleTimeString(), price: p.price }))}>
                    <XAxis dataKey="time" hide />
                    <YAxis domain={['auto', 'auto']} width={60} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="price" stroke="#3b82f6" dot={false} strokeWidth={2} isAnimationActive={false} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export default RealtimeChart;






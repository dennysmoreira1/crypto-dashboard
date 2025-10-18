import { useEffect, useRef, useState } from 'react';
import './App.css';
import RealtimeChart from './components/RealtimeChart';
import KpiCards from './components/KpiCards';
import DataTable, { type TickerRow } from './components/DataTable';
import Toolbar from './components/Toolbar';
import { fetch24hStatsMany } from './services/api';
import { SUPPORTED_SYMBOLS } from './constants/symbols';
import { getSymbolDisplayName } from './constants/symbols';

function App() {
  const [symbol, setSymbol] = useState<string>('BTCUSDT');
  const tableRef = useRef<HTMLDivElement>(null!);
  const [rows, setRows] = useState<TickerRow[]>([]);

  useEffect(() => {
    const name = getSymbolDisplayName(symbol);
    document.title = `CryptoDashX — ${name} (${symbol})`;
  }, [symbol]);

  useEffect(() => {
    let cancelled = false;
    function load() {
      fetch24hStatsMany([...SUPPORTED_SYMBOLS]).then((stats) => {
        if (cancelled) return;
        const mapped: TickerRow[] = stats.map(s => ({
          symbol: s.symbol,
          lastPrice: s.lastPrice,
          changePercent: s.priceChangePercent24h,
          volume: s.volume24h,
        }));
        setRows(mapped);
      }).catch(() => {
        // ignore fetch errors for table; keep previous rows
      });
    }
    load();
    const id = window.setInterval(load, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h1 style={{ margin: 0, fontSize: 24 }}>Dashboard en tiempo real</h1>
      <Toolbar onSymbolChange={setSymbol} tableElementRef={tableRef} currentSymbol={symbol} />
      <KpiCards symbol={symbol} />
      <RealtimeChart symbol={symbol} />
      <div ref={tableRef}>
        <DataTable rows={rows} />
      </div>
    </div>
  );
}

export default App;

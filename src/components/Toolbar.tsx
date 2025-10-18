import { useEffect, useId, useState } from 'react';
import { exportCsv, exportPdf } from '../utils/exporters';
import { SUPPORTED_SYMBOLS, getSymbolDisplayName } from '../constants/symbols';

interface Props {
    onSymbolChange: (symbol: string) => void;
    tableElementRef: React.RefObject<HTMLDivElement>;
    currentSymbol: string;
}

const BINANCE_SYMBOLS = SUPPORTED_SYMBOLS as unknown as string[];

export function Toolbar({ onSymbolChange, tableElementRef, currentSymbol }: Props) {
    const [symbol, setSymbol] = useState(currentSymbol);
    const [theme, setTheme] = useState<'light' | 'dark'>(() => (document.documentElement.dataset.theme as 'light' | 'dark') || 'dark');
    const selectId = useId();

    useEffect(() => {
        // Keep local select in sync if parent changes the symbol externally
        setSymbol(currentSymbol);
    }, [currentSymbol]);

    useEffect(() => {
        onSymbolChange(symbol);
    }, [symbol, onSymbolChange]);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    return (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label htmlFor={selectId} style={{ fontSize: 12, opacity: 0.8 }}>Símbolo</label>
                <select id={selectId} value={symbol} onChange={(e) => setSymbol(e.target.value)}
                    style={{ padding: 8, borderRadius: 6, border: '1px solid var(--card-border)', background: 'var(--input-bg)', color: 'var(--text)' }}>
                    {BINANCE_SYMBOLS.map(s => <option key={s} value={s}>{getSymbolDisplayName(s)} ({s})</option>)}
                </select>
                <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} style={btnStyle}>
                    {theme === 'dark' ? 'Claro' : 'Oscuro'}
                </button>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => exportCsv('tabla.csv', collectTableRows(tableElementRef.current))} style={btnStyle}>Exportar CSV</button>
                <button onClick={() => { const el = tableElementRef.current; if (el) { void exportPdf('dashboard.pdf', el); } }} style={btnStyle}>Exportar PDF</button>
            </div>
        </div>
    );
}

const btnStyle: React.CSSProperties = {
    padding: '8px 10px',
    borderRadius: 6,
    border: '1px solid var(--card-border)',
    background: 'var(--button-bg)',
    color: 'var(--text)'
};

function collectTableRows(root: HTMLElement | null): Array<Record<string, unknown>> {
    if (!root) return [];
    const rows: Array<Record<string, unknown>> = [];
    const table = root.querySelector('table');
    if (!table) return rows;
    const ths = Array.from(table.querySelectorAll('thead th'));
    const headers = ths.map(th => th.textContent?.trim() ?? '');
    const trs = Array.from(table.querySelectorAll('tbody tr'));
    trs.forEach(tr => {
        const cells = Array.from(tr.querySelectorAll('td'));
        const obj: Record<string, unknown> = {};
        cells.forEach((td, i) => { obj[headers[i] || `col_${i}`] = td.textContent?.trim() ?? ''; });
        rows.push(obj);
    });
    return rows;
}

export default Toolbar;



import { useMemo, useState, useId } from 'react';
import { getSymbolDisplayName } from '../constants/symbols';
import { type ColumnDef, getCoreRowModel, getFilteredRowModel, getSortedRowModel, useReactTable, flexRender } from '@tanstack/react-table';

export interface TickerRow {
    symbol: string;
    lastPrice: number;
    changePercent: number;
    volume: number;
}

interface Props {
    rows: TickerRow[];
}

export function DataTable({ rows }: Props) {
    const [globalFilter, setGlobalFilter] = useState('');
    const searchInputId = useId();

    const columns = useMemo<ColumnDef<TickerRow>[]>(() => [
        { accessorKey: 'symbol', header: 'Símbolo', cell: info => `${getSymbolDisplayName(info.row.original.symbol)} (${info.row.original.symbol})` },
        { accessorKey: 'lastPrice', header: 'Último', cell: info => (info.getValue() as number).toFixed(4) },
        { accessorKey: 'changePercent', header: 'Cambio %', cell: info => `${(info.getValue() as number).toFixed(2)}%` },
        { accessorKey: 'volume', header: 'Volumen', cell: info => Intl.NumberFormat().format(info.getValue() as number) },
    ], []);

    const table = useReactTable({
        data: rows,
        columns,
        state: { globalFilter },
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        globalFilterFn: 'includesString',
    });

    return (
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 8, padding: 12 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input
                    id={searchInputId}
                    name="globalFilter"
                    aria-label="Buscar"
                    placeholder="Filtrar símbolos..."
                    value={globalFilter ?? ''}
                    onChange={e => setGlobalFilter(e.target.value)}
                    style={{ padding: 8, borderRadius: 6, border: '1px solid var(--card-border)', background: 'var(--input-bg)', color: 'var(--text)' }}
                />
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map(header => (
                                    <th key={header.id} style={{ textAlign: 'left', padding: '8px 6px', borderBottom: '1px solid var(--card-border)', fontWeight: 600, fontSize: 12 }}>
                                        {header.isPlaceholder ? null : (
                                            <button onClick={header.column.getToggleSortingHandler()} style={{ background: 'transparent', border: 0, padding: 0, color: 'var(--text)', cursor: 'pointer' }}>
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                                {{ asc: ' ▲', desc: ' ▼' }[header.column.getIsSorted() as string] ?? ''}
                                            </button>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {table.getRowModel().rows.map(row => (
                            <tr key={row.id}>
                                {row.getVisibleCells().map(cell => (
                                    <td key={cell.id} style={{ padding: '8px 6px', borderBottom: '1px solid var(--card-border)', fontSize: 13 }}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DataTable;



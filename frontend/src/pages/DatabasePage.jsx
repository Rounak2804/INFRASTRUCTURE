import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Database, RefreshCw } from 'lucide-react';
import { fetchDatabaseTable } from '../utils/api';

function formatCell(value) {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
}

function formatTableName(table) {
    return table.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}

export default function DatabasePage() {
    const [table, setTable] = useState('projects');
    const [tableData, setTableData] = useState(null);
    const [page, setPage] = useState(1);
    const [refreshKey, setRefreshKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError('');

        fetchDatabaseTable(table, page)
            .then(data => {
                if (!cancelled) setTableData(data);
            })
            .catch(err => {
                if (!cancelled) setError(err.message || 'Unable to load database records.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [table, page, refreshKey]);

    const totalPages = useMemo(() => {
        if (!tableData?.total) return 1;
        return Math.max(1, Math.ceil(tableData.total / tableData.page_size));
    }, [tableData]);

    function selectTable(nextTable) {
        setTable(nextTable);
        setPage(1);
    }

    function refresh() {
        setRefreshKey(currentKey => currentKey + 1);
    }

    const columns = tableData?.columns || [];
    const rows = tableData?.rows || [];
    const availableTables = tableData?.tables || [
        'users', 'contractors', 'projects', 'milestones',
        'field_updates', 'photos', 'alerts', 'expenses',
    ];

    return (
        <div className="page-stack">
            <div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>Database</strong></div>
            <section className="card-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Database color="#2563eb" size={22} /> Database records
                        </h1>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.35rem 0 0' }}>
                            Read-only view of the data currently used by InfraSight.
                        </p>
                    </div>
                    <button type="button" onClick={refresh} className="secondary-button" disabled={loading} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                </div>
            </section>

            <section className="card-panel">
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {availableTables.map(item => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => selectTable(item)}
                            className={item === table ? 'primary-button' : 'secondary-button'}
                            style={{ padding: '0.5rem 0.75rem' }}
                        >
                            {formatTableName(item)}
                        </button>
                    ))}
                </div>
            </section>

            <section className="card-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)' }}>{formatTableName(table)}</h3>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                            {tableData ? `${tableData.total} total record${tableData.total === 1 ? '' : 's'}` : 'Loading records...'}
                        </span>
                    </div>
                    {tableData && (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                            Page {tableData.page} of {totalPages}
                        </span>
                    )}
                </div>

                {loading && <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading database records...</div>}
                {!loading && error && <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--status-red)' }}>{error}</div>}
                {!loading && !error && rows.length === 0 && <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>This table has no records.</div>}
                {!loading && !error && rows.length > 0 && (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: Math.max(760, columns.length * 150) }}>
                            <thead>
                                <tr style={{ background: 'var(--bg-primary)' }}>
                                    {columns.map(column => (
                                        <th key={column} style={{ textAlign: 'left', padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                                            {column.replaceAll('_', ' ')}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row, rowIndex) => (
                                    <tr key={row.id || `${table}-${rowIndex}`}>
                                        {columns.map(column => (
                                            <td key={`${rowIndex}-${column}`} style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)', fontSize: '0.78rem', verticalAlign: 'top', maxWidth: 320, wordBreak: 'break-word' }}>
                                                {formatCell(row[column])}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && !error && tableData && totalPages > 1 && (
                    <div style={{ padding: '0.85rem 1.25rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.75rem' }}>
                        <button type="button" className="secondary-button" onClick={() => setPage(current => current - 1)} disabled={page <= 1} aria-label="Previous page">
                            <ChevronLeft size={16} />
                        </button>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Page {page} of {totalPages}</span>
                        <button type="button" className="secondary-button" onClick={() => setPage(current => current + 1)} disabled={page >= totalPages} aria-label="Next page">
                            <ChevronRight size={16} />
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}

import React, { useMemo, useState } from 'react';
import './OddsTable.css';
import type { EventODD } from './eventOdd';
import { Link } from 'react-router-dom';
/* ─────────────── helpers ─────────────── */

const formatTime = (iso: string): string => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
};

type SortKey =
    | 'event_name'
    | 'start_time'
    | 'tournament_name'
    | 'bet_provider'
    | 'market_kind'
    | 'interval_kind'
    | 'result_kind'
    | 'player'
    | 'line'
    | 'selection_kind'
    | 'price';

type SortDir = 'asc' | 'desc';

interface Column {
    key: SortKey;
    label: string;
    numeric?: boolean;
}

const COLUMNS: Column[] = [
    { key: 'start_time', label: 'Start' },
    { key: 'tournament_name', label: 'Tournament' },
    { key: 'event_name', label: 'Event' },
    { key: 'bet_provider', label: 'Book' },
    { key: 'market_kind', label: 'Market' },
    { key: 'interval_kind', label: 'Interval' },
    { key: 'result_kind', label: 'Result' },
    { key: 'player', label: 'Player' },
    { key: 'line', label: 'Line', numeric: true },
    { key: 'selection_kind', label: 'Selection' },
    { key: 'price', label: 'Price', numeric: true },
];

/** Уникальные значения поля — для выпадающих фильтров. */
const uniqueValues = (rows: EventODD[], key: keyof EventODD): string[] => {
    const set = new Set<string>();
    for (const row of rows) {
        const value = row[key];
        if (typeof value === 'string' && value !== '') set.add(value);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
};

const PAGE_SIZE = 100;
const ANY = '';

/* ─────────────── component ─────────────── */

export interface OddsTableProps {
    odds: EventODD[];
}

const OddsTable: React.FC<OddsTableProps> = ({ odds }) => {
    const [search, setSearch] = useState('');
    const [tournament, setTournament] = useState(ANY);
    const [provider, setProvider] = useState(ANY);
    const [market, setMarket] = useState(ANY);
    const [selection, setSelection] = useState(ANY);
    const [playersOnly, setPlayersOnly] = useState(false);
    const [sortKey, setSortKey] = useState<SortKey>('start_time');
    const [sortDir, setSortDir] = useState<SortDir>('asc');
    const [page, setPage] = useState(0);

    const tournaments = useMemo(() => uniqueValues(odds, 'tournament_name'), [odds]);
    const providers = useMemo(() => uniqueValues(odds, 'bet_provider'), [odds]);
    const markets = useMemo(() => uniqueValues(odds, 'market_kind'), [odds]);
    const selections = useMemo(() => uniqueValues(odds, 'selection_kind'), [odds]);

    /** Любая смена фильтра возвращает на первую страницу. */
    const withReset =
        <T,>(setter: (v: T) => void) =>
        (value: T) => {
            setter(value);
            setPage(0);
        };

    const filtered = useMemo(() => {
        const needle = search.trim().toLowerCase();

        return odds.filter((row) => {
            if (tournament && row.tournament_name !== tournament) return false;
            if (provider && row.bet_provider !== provider) return false;
            if (market && row.market_kind !== market) return false;
            if (selection && row.selection_kind !== selection) return false;
            if (playersOnly && !row.is_player_market) return false;
            if (needle) {
                const haystack = `${row.event_name} ${row.player ?? ''}`.toLowerCase();
                if (!haystack.includes(needle)) return false;
            }
            return true;
        });
    }, [odds, search, tournament, provider, market, selection, playersOnly]);

    const sorted = useMemo(() => {
        const factor = sortDir === 'asc' ? 1 : -1;

        return [...filtered].sort((a, b) => {
            if (sortKey === 'start_time') {
                return (
                    factor *
                    (new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
                );
            }
            if (sortKey === 'line' || sortKey === 'price') {
                return factor * ((a[sortKey] ?? 0) - (b[sortKey] ?? 0));
            }
            const av = (a[sortKey] ?? '') as string;
            const bv = (b[sortKey] ?? '') as string;
            return factor * av.localeCompare(bv);
        });
    }, [filtered, sortKey, sortDir]);

    const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
    const safePage = Math.min(page, pageCount - 1);
    const pageRows = sorted.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

    const toggleSort = (key: SortKey) => {
        if (key === sortKey) {
            setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDir('asc');
        }
        setPage(0);
    };

    const resetFilters = () => {
        setSearch('');
        setTournament(ANY);
        setProvider(ANY);
        setMarket(ANY);
        setSelection(ANY);
        setPlayersOnly(false);
        setPage(0);
    };

    const filtersActive =
        search !== '' ||
        tournament !== ANY ||
        provider !== ANY ||
        market !== ANY ||
        selection !== ANY ||
        playersOnly;

    return (
        <div className="odds-table">
            <div className="odds-table__filters">
                <input
                    className="odds-table__search"
                    type="search"
                    placeholder="Search event or player"
                    value={search}
                    onChange={(e) => withReset(setSearch)(e.target.value)}
                />

                <select
                    className="odds-table__select"
                    value={tournament}
                    onChange={(e) => withReset(setTournament)(e.target.value)}
                    aria-label="Tournament"
                >
                    <option value={ANY}>All tournaments</option>
                    {tournaments.map((v) => (
                        <option key={v} value={v}>{v}</option>
                    ))}
                </select>

                <select
                    className="odds-table__select"
                    value={provider}
                    onChange={(e) => withReset(setProvider)(e.target.value)}
                    aria-label="Bookmaker"
                >
                    <option value={ANY}>All books</option>
                    {providers.map((v) => (
                        <option key={v} value={v}>{v}</option>
                    ))}
                </select>

                <select
                    className="odds-table__select"
                    value={market}
                    onChange={(e) => withReset(setMarket)(e.target.value)}
                    aria-label="Market"
                >
                    <option value={ANY}>All markets</option>
                    {markets.map((v) => (
                        <option key={v} value={v}>{v}</option>
                    ))}
                </select>

                <select
                    className="odds-table__select"
                    value={selection}
                    onChange={(e) => withReset(setSelection)(e.target.value)}
                    aria-label="Selection"
                >
                    <option value={ANY}>All selections</option>
                    {selections.map((v) => (
                        <option key={v} value={v}>{v}</option>
                    ))}
                </select>

                <label className="odds-table__check">
                    <input
                        type="checkbox"
                        checked={playersOnly}
                        onChange={(e) => withReset(setPlayersOnly)(e.target.checked)}
                    />
                    Player markets
                </label>

                {filtersActive && (
                    <button type="button" className="odds-table__reset" onClick={resetFilters}>
                        Reset
                    </button>
                )}

                <span className="odds-table__count">
                    {sorted.length.toLocaleString('en-US')} of{' '}
                    {odds.length.toLocaleString('en-US')}
                </span>
            </div>

            <div className="odds-table__scroll">
                <table className="odds-table__table">
                    <thead>
                        <tr>
                            {COLUMNS.map((c) => {
                                const active = sortKey === c.key;
                                return (
                                    <th
                                        key={c.key}
                                        scope="col"
                                        className={`odds-th${c.numeric ? ' odds-th--num' : ''}${
                                            active ? ' odds-th--active' : ''
                                        }`}
                                        aria-sort={
                                            active
                                                ? sortDir === 'asc'
                                                    ? 'ascending'
                                                    : 'descending'
                                                : 'none'
                                        }
                                    >
                                        <button
                                            type="button"
                                            className="odds-th__button"
                                            onClick={() => toggleSort(c.key)}
                                        >
                                            {c.label}
                                            <span className="odds-th__arrow">
                                                {active ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                                            </span>
                                        </button>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {pageRows.map((row) => (
                            <tr key={row.id} className="odds-tr">
                                <td className="odds-td odds-td--num">{formatTime(row.start_time)}</td>
                                <td className="odds-td odds-td--muted">{row.tournament_name}</td>
                                <td className="odds-td odds-td--strong">{row.event_name}</td>
                                <td className="odds-td">{row.bet_provider}</td>
                                <td className="odds-td">{row.market_kind}</td>
                                <td className="odds-td odds-td--muted">{row.interval_kind}</td>
                                <td className="odds-td odds-td--muted">{row.result_kind}</td>
                                <td className="odds-td">{row.player ?? '—'}</td>
                                <td className="odds-td odds-td--num">{row.line}</td>
                                <td className="odds-td">{row.selection_kind}</td>
                                <td className="odds-td odds-td--num odds-td--price">
                                    {row.price.toFixed(2)}
                                </td>
                                <td>
                                    <Link to={`/calculators/kelly/${row.price.toFixed(2)}`}>kelly</Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {sorted.length === 0 && (
                    <p className="odds-table__empty">No odds match these filters.</p>
                )}
            </div>

            {pageCount > 1 && (
                <div className="odds-table__pager">
                    <button
                        type="button"
                        className="odds-table__page-btn"
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        disabled={safePage === 0}
                    >
                        Previous
                    </button>
                    <span className="odds-table__page-info">
                        Page {safePage + 1} of {pageCount}
                    </span>
                    <button
                        type="button"
                        className="odds-table__page-btn"
                        onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                        disabled={safePage >= pageCount - 1}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default OddsTable;

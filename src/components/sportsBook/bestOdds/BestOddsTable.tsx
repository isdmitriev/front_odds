import React, { useMemo, useState } from 'react';
import './BestOddsTable.css';
import type { BestODD } from './bestOdd';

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

const ALL_TOURNAMENTS = '';

interface MarketOption {
    config: string;
    count: number;
}

/** Рынки строятся из того, что реально пришло: значение + число строк. */
const collectMarkets = (rows: BestODD[]): MarketOption[] => {
    const counts = new Map<string, number>();
    for (const row of rows) {
        if (!row.market_config) continue;
        counts.set(row.market_config, (counts.get(row.market_config) ?? 0) + 1);
    }
    return Array.from(counts, ([config, count]) => ({ config, count })).sort(
        (a, b) => b.count - a.count || a.config.localeCompare(b.config),
    );
};

/** По умолчанию мани-лайн; если его нет — самый населённый рынок. */
const defaultMarket = (markets: MarketOption[]): string => {
    if (markets.length === 0) return '';
    const moneyline = markets.find((m) =>
        m.config.toLowerCase().startsWith('1x2'),
    );
    return (moneyline ?? markets[0]).config;
};

/* ─────────────── component ─────────────── */

export interface BestOddsTableProps {
    odds: BestODD[];
}

const BestOddsTable: React.FC<BestOddsTableProps> = ({ odds }) => {
    const markets = useMemo(() => collectMarkets(odds), [odds]);

    const [market, setMarket] = useState<string | null>(null);
    const [tournament, setTournament] = useState(ALL_TOURNAMENTS);
    const [search, setSearch] = useState('');

    /** null означает «выбор ещё не делали» — берём дефолт из данных. */
    const activeMarket = market ?? defaultMarket(markets);

    /** Турниры показываем только те, что есть внутри выбранного рынка. */
    const tournaments = useMemo(() => {
        const set = new Set<string>();
        for (const row of odds) {
            if (row.market_config === activeMarket && row.tournament_name) {
                set.add(row.tournament_name);
            }
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [odds, activeMarket]);

    const rows = useMemo(() => {
        const needle = search.trim().toLowerCase();

        return odds
            .filter((row) => {
                if (row.market_config !== activeMarket) return false;
                if (tournament && row.tournament_name !== tournament) return false;
                if (needle && !row.event_name.toLowerCase().includes(needle)) return false;
                return true;
            })
            .sort(
                (a, b) =>
                    new Date(a.start_time).getTime() - new Date(b.start_time).getTime() ||
                    a.event_name.localeCompare(b.event_name),
            );
    }, [odds, activeMarket, tournament, search]);

    const selectMarket = (config: string) => {
        setMarket(config);
        setTournament(ALL_TOURNAMENTS);
    };

    return (
        <div className="bo">
            <div className="bo__markets" role="group" aria-label="Market">
                {markets.map((m) => (
                    <button
                        key={m.config}
                        type="button"
                        className={`bo-chip${m.config === activeMarket ? ' bo-chip--active' : ''}`}
                        aria-pressed={m.config === activeMarket}
                        onClick={() => selectMarket(m.config)}
                    >
                        <span className="bo-chip__name">{m.config}</span>
                        <span className="bo-chip__count">{m.count}</span>
                    </button>
                ))}
            </div>

            <div className="bo__filters">
                <input
                    className="bo__search"
                    type="search"
                    placeholder="Search event"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    className="bo__select"
                    value={tournament}
                    onChange={(e) => setTournament(e.target.value)}
                    aria-label="Tournament"
                >
                    <option value={ALL_TOURNAMENTS}>All tournaments</option>
                    {tournaments.map((name) => (
                        <option key={name} value={name}>
                            {name}
                        </option>
                    ))}
                </select>

                <span className="bo__count">
                    {rows.length.toLocaleString('en-US')}{' '}
                    {rows.length === 1 ? 'line' : 'lines'}
                </span>
            </div>

            <div className="bo__scroll">
                <table className="bo__table">
                    <thead>
                        <tr>
                            <th className="bo-th" scope="col">Tournament</th>
                            <th className="bo-th" scope="col">Event</th>
                            <th className="bo-th" scope="col">Start</th>
                            <th className="bo-th bo-th--num" scope="col">Line</th>
                            <th className="bo-th" scope="col">Selection</th>
                            <th className="bo-th bo-th--num" scope="col">Best price</th>
                            <th className="bo-th" scope="col">Book</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.id} className="bo-tr">
                                <td className="bo-td bo-td--muted">{row.tournament_name}</td>
                                <td className="bo-td bo-td--strong">{row.event_name}</td>
                                <td className="bo-td bo-td--num">{formatTime(row.start_time)}</td>
                                <td className="bo-td bo-td--num">{row.line}</td>
                                <td className="bo-td">{row.selection_kind}</td>
                                <td className="bo-td bo-td--num bo-td--price">
                                    {row.max_price.toFixed(2)}
                                </td>
                                <td className="bo-td">{row.bet_provider}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {rows.length === 0 && (
                    <p className="bo__empty">No lines match these filters.</p>
                )}
            </div>
        </div>
    );
};

export default BestOddsTable;

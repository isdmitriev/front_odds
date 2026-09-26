import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../eventOddsView/EventOddsTable.css';
import './LiveOddsTable.css';
import type BetEventOdds from '../../../common/BetEventOdds';
import type { MarketBlock, OutcomeRow, PriceCell } from '../../../common/BetEventOdds';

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

/** run_outs → Run outs. Приходят технические ключи, показываем человеческие. */
const humanize = (value?: string | null): string => {
    if (!value) return '';
    const clean = value.replace(/[_-]+/g, ' ').trim();
    return clean.charAt(0).toUpperCase() + clean.slice(1);
};

/** «Over 22.5», «Home», «A. Russell 30.5». Линию скрываем, когда её нет. */
const rowLabel = (row: OutcomeRow): string => {
    const parts = [humanize(row.player_name), humanize(row.outcome_name)];
    if (row.parametr !== null && row.parametr !== undefined && row.parametr !== 0) {
        parts.push(String(row.parametr));
    }
    return parts.filter(Boolean).join(' ');
};

/** Порядок строк: сначала по линии, потом по названию. */
const sortRows = (rows: OutcomeRow[]): OutcomeRow[] =>
    [...rows].sort(
        (a, b) =>
            (a.parametr ?? 0) - (b.parametr ?? 0) ||
            a.outcome_name.localeCompare(b.outcome_name),
    );

/** Колонки букмекеров: те, что реально есть в рынке, частые — левее. */
const collectBookmakers = (rows: OutcomeRow[]): string[] => {
    const counts = new Map<string, number>();
    for (const row of rows) {
        for (const cell of row.prices) {
            counts.set(cell.bookmaker, (counts.get(cell.bookmaker) ?? 0) + 1);
        }
    }
    return Array.from(counts.keys()).sort(
        (a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b),
    );
};

const ROWS_COLLAPSED = 10;

/* ─────────────── ссылка на ставку ─────────────── */

export interface BetHrefArgs {
    fixtureId: string;
    outcomeId: string;
    bookmaker: string;
    price: number;
    betslip?: string | null;
}

/** Купон букмекера, если он пришёл; иначе внутренний маршрут. */
const defaultBetHref = ({ fixtureId, outcomeId, bookmaker, price, betslip }: BetHrefArgs): string => {
    if (betslip) return betslip;
    return `/betform/${encodeURIComponent(fixtureId)}/${encodeURIComponent(outcomeId)}/${encodeURIComponent(bookmaker)}/${encodeURIComponent(price)}`;
};

/* ─────────────── ссылка на калькулятор Келли ─────────────── */

/** Клик по Kelly ведёт в калькулятор с данными исхода: цена, матч, исход, букмекер. */
const betKellyHref = ({ fixtureId, outcomeId, bookmaker, price }: BetHrefArgs): string =>
    `/calculators/kelly/${encodeURIComponent(price.toFixed(2))}/${encodeURIComponent(fixtureId)}/${encodeURIComponent(outcomeId)}/${encodeURIComponent(bookmaker)}`;

/* ─────────────── ссылка на калькулятор EV ─────────────── */

/** Клик по EV ведёт в калькулятор с данными исхода: цена, матч, исход, букмекер. */
const evHref = ({ fixtureId, outcomeId, bookmaker, price }: BetHrefArgs): string =>
    `/calculators/expectedValue/${encodeURIComponent(price.toFixed(2))}/${encodeURIComponent(fixtureId)}/${encodeURIComponent(outcomeId)}/${encodeURIComponent(bookmaker)}`;

/* ─────────────── ячейка цены ─────────────── */

interface PriceProps {
    cell?: PriceCell;
    fixtureId: string;
    outcomeId: string;
    showBet: boolean;
    betHref: (args: BetHrefArgs) => string;
}

const PriceBox: React.FC<PriceProps> = ({ cell, fixtureId, outcomeId, showBet, betHref }) => {
    if (!cell) return <td className="eo-td eo-td--empty">—</td>;

    const href = betHref({
        fixtureId,
        outcomeId,
        bookmaker: cell.bookmaker,
        price: cell.price,
        betslip: cell.betslip,
    });
    const external = Boolean(cell.betslip);

    return (
        <td className={`eo-td eo-td--book${cell.is_best ? ' eo-td--top' : ''}`}>
            <span className="eo-price">{cell.price.toFixed(2)}</span>
            {showBet && external && (
                <a
                    className="eo-bet"
                    href={href}
                    title={`${cell.bookmaker} · ${cell.price.toFixed(2)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Bet
                </a>
            )}
            {showBet && !external && (
                <Link
                    className="eo-bet"
                    to={href}
                    title={`${cell.bookmaker} · ${cell.price.toFixed(2)}`}
                >
                    Bet
                </Link>
            )}
            {showBet && (
                <Link
                    className="eo-bet"
                    to={betKellyHref({ fixtureId, outcomeId, bookmaker: cell.bookmaker, price: cell.price })}
                    title={`Kelly · ${cell.price.toFixed(2)}`}
                >
                    Kelly
                </Link>
            )}
            {showBet && (
                <Link
                    className="eo-bet"
                    to={evHref({ fixtureId, outcomeId, bookmaker: cell.bookmaker, price: cell.price })}
                    title={`EV · ${cell.price.toFixed(2)}`}
                >
                    EV
                </Link>
            )}
            {/* Link: купон исхода у букмекера; без betslip — просто кнопка. */}
            {showBet && cell.betslip && (
                <a
                    className="eo-bet"
                    href={cell.betslip}
                    title={`Betslip · ${cell.bookmaker}`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Link
                </a>
            )}
            {showBet && !cell.betslip && (
                <button type="button" className="eo-bet lo-link-btn" title="No betslip">
                    Link
                </button>
            )}
        </td>
    );
};

/* ─────────────── блок рынка ─────────────── */

interface MarketProps {
    market: MarketBlock;
    fixtureId: string;
    showBet: boolean;
    betHref: (args: BetHrefArgs) => string;
}

const MarketSection: React.FC<MarketProps> = ({ market, fixtureId, showBet, betHref }) => {
    const [expanded, setExpanded] = useState(false);

    const rows = useMemo(() => sortRows(market.rows), [market.rows]);
    const books = useMemo(() => collectBookmakers(market.rows), [market.rows]);

    const hidden = rows.length - ROWS_COLLAPSED;
    const visible = expanded || hidden <= 0 ? rows : rows.slice(0, ROWS_COLLAPSED);

    const meta = [market.period, market.subject].filter(Boolean).map(humanize).join(' · ');

    return (
        <section className="eo-market">
            <header className="eo-market__head">
                <h3 className="eo-market__name">{humanize(market.market_name)}</h3>
                {meta && <span className="eo-market__meta">{meta}</span>}
                {market.is_player_market && <span className="eo-market__tag">Players</span>}
            </header>

            <div className="eo-market__scroll">
                <table className="eo-table">
                    <thead>
                        <tr>
                            <th className="eo-th eo-th--outcome" scope="col">
                                Outcome
                            </th>
                            <th className="eo-th eo-th--num eo-th--best" scope="col">
                                Best odds
                            </th>
                            <th className="eo-th eo-th--num" scope="col">
                                Avg odds
                            </th>
                            {books.map((book) => (
                                <th key={book} className="eo-th eo-th--num" scope="col">
                                    {book}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {visible.map((row) => {
                            const byBook = new Map(row.prices.map((p) => [p.bookmaker, p]));
                            return (
                                <tr key={`${row.outcome_id}:${row.parametr ?? ''}`} className="eo-tr">
                                    <th className="eo-td eo-td--outcome" scope="row">
                                        {rowLabel(row)}
                                    </th>
                                    <td className="eo-td eo-td--num eo-td--best">
                                        {row.best_price.toFixed(2)}
                                    </td>
                                    <td className="eo-td eo-td--num eo-td--muted">
                                        {row.avg_price.toFixed(2)}
                                    </td>
                                    {books.map((book) => (
                                        <PriceBox
                                            key={book}
                                            cell={byBook.get(book)}
                                            fixtureId={fixtureId}
                                            outcomeId={row.outcome_id}
                                            showBet={showBet}
                                            betHref={betHref}
                                        />
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {hidden > 0 && (
                <button
                    type="button"
                    className="eo-market__more"
                    onClick={() => setExpanded((v) => !v)}
                >
                    {expanded ? 'Show fewer' : `Show ${hidden} more`}
                </button>
            )}
        </section>
    );
};

/* ─────────────── компонент ─────────────── */

export interface LiveOddsTableProps {
    event?: BetEventOdds;
    showBet?: boolean;
    betHref?: (args: BetHrefArgs) => string;
}

const LiveOddsTable: React.FC<LiveOddsTableProps> = ({
    event,
    showBet = true,
    betHref = defaultBetHref,
}) => {
    const [search, setSearch] = useState('');

    const markets = useMemo(() => {
        if (!event) return [];
        const needle = search.trim().toLowerCase();
        if (!needle) return event.markets;

        return event.markets.filter((m) => {
            const name = `${m.market_name} ${m.period ?? ''} ${m.subject ?? ''}`.toLowerCase();
            if (name.includes(needle)) return true;
            return m.rows.some((r) =>
                `${r.outcome_name} ${r.player_name ?? ''}`.toLowerCase().includes(needle),
            );
        });
    }, [event, search]);

    if (!event) {
        return (
            <div className="eo">
                <p className="eo__empty">Loading odds…</p>
            </div>
        );
    }

    const breadcrumb = [event.sport_name, event.category_name, event.tournament_name]
        .filter(Boolean)
        .join(' › ');

    return (
        <div className="eo">
            <header className="eo__head">
                <div className="eo__head-top">
                    <span className="lo-head-left">
                        <span className="lo-live" aria-label="Live odds">
                            <span className="lo-live__dot" />
                            Live
                        </span>
                        <span className="eo__breadcrumb">{breadcrumb}</span>
                    </span>
                    <time className="eo__time" dateTime={event.start_time}>
                        {formatTime(event.start_time)}
                    </time>
                </div>
                <h2 className="eo__event">{event.event_name}</h2>
                {event.updated_at && (
                    <span className="eo__updated">Odds updated {formatTime(event.updated_at)}</span>
                )}
            </header>

            <div className="eo__filters">
                <input
                    className="eo__search"
                    type="search"
                    placeholder="Search market"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <span className="eo__count">
                    {markets.length.toLocaleString('en-US')}{' '}
                    {markets.length === 1 ? 'market' : 'markets'}
                </span>
            </div>

            {markets.length === 0 ? (
                <p className="eo__empty">No markets match this search.</p>
            ) : (
                markets.map((market) => (
                    <MarketSection
                        key={market.market_id}
                        market={market}
                        fixtureId={event.fixture_id}
                        showBet={showBet}
                        betHref={betHref}
                    />
                ))
            )}
        </div>
    );
};

export default LiveOddsTable;

import React, { useMemo, useState } from 'react';
import './EventFeedCard.css';
import type {
    EventFeed,
    MoneyLine,
    Total,
    TotalMarkets,
    TiedMatch,
    WinCoin,
} from './eventFeed';

/* ─────────────── helpers ─────────────── */

type Price = number | null | undefined;

const hasPrice = (p: Price): p is number =>
    typeof p === 'number' && Number.isFinite(p);

const formatPrice = (p: Price): string => (hasPrice(p) ? p.toFixed(2) : '—');

const formatStartTime = (iso: string): string => {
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

/** Machine codes → readable labels. Unknown codes are shown as they are. */
const KIND_LABELS: Record<string, string> = {
    runs: 'Runs',
    wickets: 'Wickets',
    boundaries: 'Boundaries',
    sixes: 'Sixes',
    fours: 'Fours',
    match: 'Match',
    innings_1: '1st innings',
    innings_2: '2nd innings',
    first_6_overs: 'First 6 overs',
    first_10_overs: 'First 10 overs',
};

const labelOf = (kind: string): string => KIND_LABELS[kind] ?? kind;

const totalTitle = (m: TotalMarkets): string =>
    `Total · ${labelOf(m.result_kind)} · ${labelOf(m.interval_kind)}`;

/** Best (highest) price per column. Ties are all highlighted. */
const bestPerColumn = (rows: Price[][], columnCount: number): boolean[][] => {
    const flags = rows.map(() => new Array<boolean>(columnCount).fill(false));

    for (let col = 0; col < columnCount; col++) {
        let best = -Infinity;
        for (const row of rows) {
            const price = row[col];
            if (hasPrice(price) && price > best) best = price;
        }
        if (best === -Infinity) continue;
        rows.forEach((row, i) => {
            const price = row[col];
            if (hasPrice(price) && price === best) flags[i][col] = true;
        });
    }
    return flags;
};

/* ─────────────── simple market table ─────────────── */

interface SimpleColumn {
    key: string;
    label: string;
}

interface SimpleRow {
    provider: string;
    values: Price[];
}

interface SimpleMarketProps {
    title: string;
    columns: SimpleColumn[];
    rows: SimpleRow[];
    idPrefix: string;
}

const SimpleMarket: React.FC<SimpleMarketProps> = ({
    title,
    columns,
    rows,
    idPrefix,
}) => {
    const best = useMemo(
        () => bestPerColumn(rows.map((r) => r.values), columns.length),
        [rows, columns.length],
    );

    if (rows.length === 0) return null;

    return (
        <section className="oc-market">
            <h3 className="oc-market__title">{title}</h3>
            <div className="oc-scroll">
                <table className="oc-table">
                    <thead>
                        <tr>
                            <th className="oc-th oc-th--provider" scope="col">
                                Bookmaker
                            </th>
                            {columns.map((c) => (
                                <th key={c.key} className="oc-th" scope="col">
                                    {c.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, rowIndex) => (
                            <tr key={`${idPrefix}:${row.provider}`} className="oc-tr">
                                <th className="oc-td oc-td--provider" scope="row">
                                    {row.provider}
                                </th>
                                {columns.map((c, colIndex) => {
                                    const price = row.values[colIndex];
                                    const isBest = best[rowIndex][colIndex];
                                    return (
                                        <td
                                            key={c.key}
                                            className={[
                                                'oc-td',
                                                'oc-td--price',
                                                isBest ? 'oc-td--best' : '',
                                                hasPrice(price) ? '' : 'oc-td--empty',
                                            ]
                                                .filter(Boolean)
                                                .join(' ')}
                                        >
                                            {formatPrice(price)}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

/* ─────────────── totals ─────────────── */

interface TotalsMarketProps {
    market: TotalMarkets;
    idPrefix: string;
}

const TotalsMarket: React.FC<TotalsMarketProps> = ({ market, idPrefix }) => {
    /** Column order: providers in order of first appearance. */
    const providers = useMemo(() => {
        const seen: string[] = [];
        for (const line of market.totals ?? []) {
            for (const t of line.totals ?? []) {
                if (!seen.includes(t.bet_provider)) seen.push(t.bet_provider);
            }
        }
        return seen;
    }, [market.totals]);

    /** One row per line: an over/under pair for every provider. */
    const grid = useMemo(
        () =>
            (market.totals ?? []).map((lineOdds) => {
                const byProvider = new Map<string, Total>();
                for (const t of lineOdds.totals ?? []) byProvider.set(t.bet_provider, t);

                const cells = providers.map((p) => {
                    const t = byProvider.get(p);
                    return { over: t?.over, under: t?.under };
                });

                const bestOver = Math.max(
                    ...cells.map((c) => (hasPrice(c.over) ? c.over : -Infinity)),
                );
                const bestUnder = Math.max(
                    ...cells.map((c) => (hasPrice(c.under) ? c.under : -Infinity)),
                );

                return { line: lineOdds.line, cells, bestOver, bestUnder };
            }),
        [market.totals, providers],
    );

    if (providers.length === 0) return null;

    return (
        <section className="oc-market">
            <h3 className="oc-market__title">{totalTitle(market)}</h3>
            <div className="oc-scroll">
                <table className="oc-table">
                    <thead>
                        <tr>
                            <th className="oc-th oc-th--provider" rowSpan={2} scope="col">
                                Line
                            </th>
                            {providers.map((p) => (
                                <th key={p} className="oc-th" colSpan={2} scope="colgroup">
                                    {p}
                                </th>
                            ))}
                        </tr>
                        <tr>
                            {providers.map((p) => (
                                <React.Fragment key={p}>
                                    <th className="oc-th oc-th--sub" scope="col">
                                        Over
                                    </th>
                                    <th className="oc-th oc-th--sub" scope="col">
                                        Under
                                    </th>
                                </React.Fragment>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {grid.map((row) => {
                            const isMain =
                                hasPrice(market.main_line) && market.main_line === row.line;
                            return (
                                <tr
                                    key={`${idPrefix}:${row.line}`}
                                    className={`oc-tr${isMain ? ' oc-tr--main' : ''}`}
                                >
                                    <th className="oc-td oc-td--provider" scope="row">
                                        {row.line}
                                        {isMain && <span className="oc-badge">main</span>}
                                    </th>
                                    {row.cells.map((cell, i) => (
                                        <React.Fragment key={providers[i]}>
                                            <td
                                                className={[
                                                    'oc-td',
                                                    'oc-td--price',
                                                    hasPrice(cell.over) && cell.over === row.bestOver
                                                        ? 'oc-td--best'
                                                        : '',
                                                    hasPrice(cell.over) ? '' : 'oc-td--empty',
                                                ]
                                                    .filter(Boolean)
                                                    .join(' ')}
                                            >
                                                {formatPrice(cell.over)}
                                            </td>
                                            <td
                                                className={[
                                                    'oc-td',
                                                    'oc-td--price',
                                                    'oc-td--pair-end',
                                                    hasPrice(cell.under) && cell.under === row.bestUnder
                                                        ? 'oc-td--best'
                                                        : '',
                                                    hasPrice(cell.under) ? '' : 'oc-td--empty',
                                                ]
                                                    .filter(Boolean)
                                                    .join(' ')}
                                            >
                                                {formatPrice(cell.under)}
                                            </td>
                                        </React.Fragment>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

/* ─────────────── event card ─────────────── */

const ALL_MARKETS = 'all';

export interface EventFeedCardProps {
    feed: EventFeed;
}

const EventFeedCard: React.FC<EventFeedCardProps> = ({ feed }) => {
    const [selected, setSelected] = useState<string>(ALL_MARKETS);

    /** A market may be missing entirely — fall back to safe values.
     *  Мемоизируем: `?? []` иначе даёт новую ссылку на каждом рендере. */
    const hasDraw = feed.money_lines?.has_draw ?? false;

    const moneyOdds = useMemo(
        () => feed.money_lines?.odds ?? [],
        [feed.money_lines],
    );

    const totalMarkets = useMemo(() => feed.totals ?? [], [feed.totals]);

    const moneyColumns = useMemo<SimpleColumn[]>(() => {
        const cols: SimpleColumn[] = [{ key: 'home', label: 'Home' }];
        if (hasDraw) cols.push({ key: 'draw', label: 'Draw' });
        cols.push({ key: 'away', label: 'Away' });
        return cols;
    }, [hasDraw]);

    const moneyRows = useMemo<SimpleRow[]>(
        () =>
            moneyOdds.map((o: MoneyLine) => ({
                provider: o.bet_provider,
                values: hasDraw ? [o.home, o.draw, o.away] : [o.home, o.away],
            })),
        [moneyOdds, hasDraw],
    );

    const tossRows = useMemo<SimpleRow[]>(
        () =>
            (feed.win_coins ?? []).map((w: WinCoin) => ({
                provider: w.bet_provider,
                values: [w.home, w.away],
            })),
        [feed.win_coins],
    );

    const tiedRows = useMemo<SimpleRow[]>(
        () =>
            (feed.tied_matches ?? []).map((t: TiedMatch) => ({
                provider: t.bet_provider,
                values: [t.yes, t.no],
            })),
        [feed.tied_matches],
    );

    /** Filter options are built from the markets this event actually has. */
    const filters = useMemo(() => {
        const items: { key: string; label: string }[] = [
            { key: ALL_MARKETS, label: 'All markets' },
        ];
        if (moneyRows.length > 0) items.push({ key: 'moneyline', label: 'Match winner' });
        totalMarkets.forEach((m) => {
            items.push({
                key: `total:${m.result_kind}:${m.interval_kind}`,
                label: totalTitle(m),
            });
        });
        if (tossRows.length > 0) items.push({ key: 'toss', label: 'Toss winner' });
        if (tiedRows.length > 0) items.push({ key: 'tied', label: 'Tied match' });
        return items;
    }, [moneyRows.length, totalMarkets, tossRows.length, tiedRows.length]);

    const shows = (key: string) => selected === ALL_MARKETS || selected === key;

    const isEmpty = filters.length === 1;

    return (
        <article className="oc-card">
            <header className="oc-card__header">
                <div className="oc-card__meta">
                    <span className="oc-card__tournament">{feed.tournament_name}</span>
                    <time className="oc-card__time" dateTime={feed.start_time}>
                        {formatStartTime(feed.start_time)}
                    </time>
                </div>
                <h2 className="oc-card__title">{feed.event_name}</h2>
            </header>

            {isEmpty ? (
                <p className="oc-empty">No odds for this event yet.</p>
            ) : (
                <>
                    <div className="oc-filters" role="group" aria-label="Market filter">
                        {filters.map((f) => (
                            <button
                                key={f.key}
                                type="button"
                                className={`oc-chip${selected === f.key ? ' oc-chip--active' : ''}`}
                                aria-pressed={selected === f.key}
                                onClick={() => setSelected(f.key)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    <div className="oc-card__body">
                        {shows('moneyline') && (
                            <SimpleMarket
                                title="Match winner"
                                columns={moneyColumns}
                                rows={moneyRows}
                                idPrefix={`${feed.fixture_id}:ml`}
                            />
                        )}

                        {totalMarkets.map((market) => {
                            const key = `total:${market.result_kind}:${market.interval_kind}`;
                            if (!shows(key)) return null;
                            return (
                                <TotalsMarket
                                    key={`${feed.fixture_id}:${key}`}
                                    market={market}
                                    idPrefix={`${feed.fixture_id}:${key}`}
                                />
                            );
                        })}

                        {shows('toss') && (
                            <SimpleMarket
                                title="Toss winner"
                                columns={[
                                    { key: 'home', label: 'Home' },
                                    { key: 'away', label: 'Away' },
                                ]}
                                rows={tossRows}
                                idPrefix={`${feed.fixture_id}:toss`}
                            />
                        )}

                        {shows('tied') && (
                            <SimpleMarket
                                title="Tied match"
                                columns={[
                                    { key: 'yes', label: 'Yes' },
                                    { key: 'no', label: 'No' },
                                ]}
                                rows={tiedRows}
                                idPrefix={`${feed.fixture_id}:tied`}
                            />
                        )}
                    </div>
                </>
            )}
        </article>
    );
};

export default EventFeedCard;

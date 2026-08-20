import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import './MoneyLinesView.css';
import type EventMarkets from "../fixturesMarkets";

/* ─────────────── types ─────────────── */

interface MoneyLineOdd {
    bet_provider: string;
    interval_kind: string;
    result_kind: string;
    draw?: number | null;
    home?: number | null;
    away?: number | null;
}

type Price = number | null | undefined;

type OutcomeKey = 'home' | 'draw' | 'away';

interface OutcomeRow {
    key: OutcomeKey;
    label: string;
    /** Цены в порядке колонок-провайдеров. */
    prices: Price[];
    best: number | null;
    avg: number | null;
}

interface MarketGroup {
    interval_kind: string;
    result_kind: string;
    providers: string[];
    rows: OutcomeRow[];
}

/* ─────────────── helpers ─────────────── */

const hasPrice = (p: Price): p is number =>
    typeof p === 'number' && Number.isFinite(p);

const formatPrice = (p: Price): string => (hasPrice(p) ? p.toFixed(2) : '—');

/** Среднее по подразумеваемым вероятностям: 1/avg(1/price). */
const averagePrice = (prices: Price[]): number | null => {
    const valid = prices.filter(hasPrice);
    if (valid.length === 0) return null;
    const impliedSum = valid.reduce((acc, p) => acc + 1 / p, 0);
    return valid.length / impliedSum;
};

const bestPrice = (prices: Price[]): number | null => {
    const valid = prices.filter(hasPrice);
    return valid.length === 0 ? null : Math.max(...valid);
};

const kindLabel = (kind: string): string => kind.replace(/_/g, ' ');

/** Группируем по (interval_kind, result_kind): своя таблица на комбинацию. */
const groupMoneyLines = (odds: MoneyLineOdd[]): MarketGroup[] => {
    const groups = new Map<string, MoneyLineOdd[]>();

    for (const odd of odds) {
        const key = `${odd.interval_kind}:${odd.result_kind}`;
        const bucket = groups.get(key);
        if (bucket) bucket.push(odd);
        else groups.set(key, [odd]);
    }

    return Array.from(groups.values()).map((bucket) => {
        // Порядок колонок: провайдеры в порядке первого появления.
        const providers: string[] = [];
        for (const odd of bucket) {
            if (!providers.includes(odd.bet_provider)) providers.push(odd.bet_provider);
        }

        const byProvider = new Map<string, MoneyLineOdd>();
        for (const odd of bucket) byProvider.set(odd.bet_provider, odd);

        // Ничья попадает в таблицу, только если её кто-то прислал.
        const hasDraw = bucket.some((o) => hasPrice(o.draw));
        const outcomes: { key: OutcomeKey; label: string }[] = [
            { key: 'home', label: 'Home' },
            ...(hasDraw ? [{ key: 'draw' as OutcomeKey, label: 'Draw' }] : []),
            { key: 'away', label: 'Away' },
        ];

        const rows: OutcomeRow[] = outcomes.map(({ key, label }) => {
            const prices = providers.map((p) => byProvider.get(p)?.[key]);
            return { key, label, prices, best: bestPrice(prices), avg: averagePrice(prices) };
        });

        return {
            interval_kind: bucket[0].interval_kind,
            result_kind: bucket[0].result_kind,
            providers,
            rows,
        };
    });
};

/* ─────────────── market table ─────────────── */

const MoneyLineTable: React.FC<{ group: MarketGroup }> = ({ group }) => (
    <section className="ml-market">
        <h3 className="ml-market__title">
            Moneyline
            <span className="ml-market__kinds">
                {kindLabel(group.interval_kind)} · {kindLabel(group.result_kind)}
            </span>
        </h3>

        <div className="ml-scroll">
            <table className="ml-table">
                <thead>
                    <tr>
                        <th className="ml-th ml-th--outcome" scope="col">
                            Outcome
                        </th>
                        <th className="ml-th ml-th--stat" scope="col">
                            Best
                            <br />
                            odds
                        </th>
                        <th className="ml-th ml-th--stat" scope="col">
                            Avg
                            <br />
                            odds
                        </th>
                        {group.providers.map((p) => (
                            <th key={p} className="ml-th" scope="col">
                                {p}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {group.rows.map((row) => (
                        <tr key={row.key} className="ml-tr">
                            <th className="ml-td ml-td--outcome" scope="row">
                                {row.label}
                            </th>

                            <td className="ml-td ml-td--best">{formatPrice(row.best)}</td>
                            <td className="ml-td ml-td--avg">{formatPrice(row.avg)}</td>

                            {row.prices.map((price, i) => (
                                <td key={group.providers[i]} className="ml-td ml-td--cell">
                                    <span
                                        className={[
                                            'ml-price',
                                            hasPrice(price) && price === row.best
                                                ? 'ml-price--best'
                                                : '',
                                            hasPrice(price) ? '' : 'ml-price--empty',
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                    >
                                        {formatPrice(price)}
                                    </span>

                                    {hasPrice(price) && (
                                        <Link
                                            className="ml-kelly"
                                            to={`/calculators/kelly/${price}`}
                                        >
                                            Kelly
                                        </Link>
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </section>
);

/* ─────────────── component ─────────────── */

export interface MoneyLinesViewProps {
    eventMarkets: EventMarkets;
}

const MoneyLinesView: React.FC<MoneyLinesViewProps> = ({ eventMarkets }) => {
    const groups = useMemo(
        () => groupMoneyLines(eventMarkets.money_lines ?? []),
        [eventMarkets.money_lines],
    );

    return (
        <div className="ml">
            <header className="ml__header">
                <div className="ml__meta">
                    <span className="ml__tournament">{eventMarkets.tournament_name}</span>
                    <time className="ml__time" dateTime={eventMarkets.start_time}>
                        {new Date(eventMarkets.start_time).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: false,
                        })}
                    </time>
                </div>
                <h2 className="ml__title">{eventMarkets.event_name}</h2>
            </header>

            {groups.length === 0 ? (
                <p className="ml__empty">No moneyline odds for this event.</p>
            ) : (
                groups.map((group) => (
                    <MoneyLineTable
                        key={`${group.interval_kind}:${group.result_kind}`}
                        group={group}
                    />
                ))
            )}
        </div>
    );
};

export default MoneyLinesView;

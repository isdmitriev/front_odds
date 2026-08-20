import React from 'react';
import { Link } from 'react-router-dom';
import './OutcomeMarketTable.css';

/* ─────────────── shared types ─────────────── */

export type Price = number | null | undefined;

/** Любая запись безлинейного рынка: провайдер и вид рынка.
 *  Цены исходов читаются по имени поля — без индексной сигнатуры,
 *  иначе конкретные интерфейсы (MoneyLineOdd и т. д.) не подойдут. */
export interface OutcomeOdd {
    bet_provider: string;
    interval_kind: string;
    result_kind: string;
}

/** Чтение цены исхода по динамическому ключу. */
const priceAt = (odd: OutcomeOdd | undefined, key: string): Price =>
    (odd as Record<string, Price> | undefined)?.[key];

export interface OutcomeDef {
    /** Имя поля в записи: 'home', 'draw', 'yes', … */
    key: string;
    label: string;
}

interface OutcomeRow {
    key: string;
    label: string;
    prices: Price[];
    best: number | null;
    avg: number | null;
}

export interface MarketGroup {
    interval_kind: string;
    result_kind: string;
    providers: string[];
    rows: OutcomeRow[];
}

/* ─────────────── helpers ─────────────── */

export const hasPrice = (p: Price): p is number =>
    typeof p === 'number' && Number.isFinite(p);

export const formatPrice = (p: Price): string =>
    hasPrice(p) ? p.toFixed(2) : '—';

/** Среднее по подразумеваемым вероятностям: 1/avg(1/price). */
const averagePrice = (prices: Price[]): number | null => {
    const valid = prices.filter(hasPrice);
    if (valid.length === 0) return null;
    return valid.length / valid.reduce((acc, p) => acc + 1 / p, 0);
};

const bestPrice = (prices: Price[]): number | null => {
    const valid = prices.filter(hasPrice);
    return valid.length === 0 ? null : Math.max(...valid);
};

export const kindLabel = (kind: string): string => kind.replace(/_/g, ' ');

/**
 * Группировка по (interval_kind, result_kind) — своя таблица на комбинацию.
 * Исход попадает в таблицу, только если его прислал хоть один провайдер:
 * так ничья не создаёт пустую строку там, где её не бывает.
 */
export const groupOutcomeOdds = <T extends OutcomeOdd>(
    odds: T[],
    outcomes: OutcomeDef[],
): MarketGroup[] => {
    const groups = new Map<string, T[]>();

    for (const odd of odds) {
        const key = `${odd.interval_kind}:${odd.result_kind}`;
        const bucket = groups.get(key);
        if (bucket) bucket.push(odd);
        else groups.set(key, [odd]);
    }

    return Array.from(groups.values()).map((bucket) => {
        const providers: string[] = [];
        for (const odd of bucket) {
            if (!providers.includes(odd.bet_provider)) providers.push(odd.bet_provider);
        }

        const byProvider = new Map<string, T>();
        for (const odd of bucket) byProvider.set(odd.bet_provider, odd);

        const rows = outcomes
            .filter((o) => bucket.some((odd) => hasPrice(priceAt(odd, o.key))))
            .map((o) => {
                const prices = providers.map((p) => priceAt(byProvider.get(p), o.key));
                return {
                    key: o.key,
                    label: o.label,
                    prices,
                    best: bestPrice(prices),
                    avg: averagePrice(prices),
                };
            });

        return {
            interval_kind: bucket[0].interval_kind,
            result_kind: bucket[0].result_kind,
            providers,
            rows,
        };
    });
};

/* ─────────────── table ─────────────── */

export interface OutcomeMarketTableProps {
    title: string;
    group: MarketGroup;
    /** Путь калькулятора; цена подставляется в конец. */
    kellyPath?: string;
}

const OutcomeMarketTable: React.FC<OutcomeMarketTableProps> = ({
    title,
    group,
    kellyPath = '/calculators/kelly',
}) => (
    <section className="om-market">
        <h3 className="om-market__title">
            {title}
            <span className="om-market__kinds">
                {kindLabel(group.interval_kind)} · {kindLabel(group.result_kind)}
            </span>
        </h3>

        <div className="om-scroll">
            <table className="om-table">
                <thead>
                    <tr>
                        <th className="om-th om-th--outcome" scope="col">Outcome</th>
                        <th className="om-th om-th--stat" scope="col">Best<br />odds</th>
                        <th className="om-th om-th--stat" scope="col">Avg<br />odds</th>
                        {group.providers.map((p) => (
                            <th key={p} className="om-th" scope="col">{p}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {group.rows.map((row) => (
                        <tr key={row.key} className="om-tr">
                            <th className="om-td om-td--outcome" scope="row">{row.label}</th>
                            <td className="om-td om-td--best">{formatPrice(row.best)}</td>
                            <td className="om-td om-td--avg">{formatPrice(row.avg)}</td>

                            {row.prices.map((price, i) => (
                                <td key={group.providers[i]} className="om-td om-td--cell">
                                    <span
                                        className={[
                                            'om-price',
                                            hasPrice(price) && price === row.best ? 'om-price--best' : '',
                                            hasPrice(price) ? '' : 'om-price--empty',
                                        ].filter(Boolean).join(' ')}
                                    >
                                        {formatPrice(price)}
                                    </span>

                                    {hasPrice(price) && (
                                        <Link className="om-kelly" to={`${kellyPath}/${price}`}>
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

export default OutcomeMarketTable;

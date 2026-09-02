import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import './OutcomeMarketTable.css';
import {
    Price,
    hasPrice,
    formatPrice,
    kindLabel,
} from './OutcomeMarketTable';
/* ─────────────── types ─────────────── */

/** Любая запись рынка с линией: тотал матча или тотал команды. */
export interface LineOdd {
    bet_provider: string;
    interval_kind: string;
    result_kind: string;
    line: number;
    over?: number | null;
    under?: number | null;
}

interface TotalRow {
    /** Ключ строки: линия + исход. */
    key: string;
    label: string;
    /** Первая из пары over/under — для отступа между линиями. */
    startsLine: boolean;
    prices: Price[];
    best: number | null;
    avg: number | null;
}

interface TotalsGroup {
    interval_kind: string;
    result_kind: string;
    providers: string[];
    rows: TotalRow[];
}

/* ─────────────── helpers ─────────────── */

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

/**
 * Группировка на два уровня: сначала по (interval_kind, result_kind) —
 * отдельная таблица, затем по line — пара строк Over/Under внутри неё.
 */
const groupTotals = (odds: LineOdd[]): TotalsGroup[] => {
    const groups = new Map<string, LineOdd[]>();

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

        // Линии по возрастанию; внутри линии — доступ по провайдеру.
        const byLine = new Map<number, Map<string, LineOdd>>();
        for (const odd of bucket) {
            let lineBucket = byLine.get(odd.line);
            if (!lineBucket) {
                lineBucket = new Map();
                byLine.set(odd.line, lineBucket);
            }
            lineBucket.set(odd.bet_provider, odd);
        }

        const lines = Array.from(byLine.keys()).sort((a, b) => a - b);
        const rows: TotalRow[] = [];

        for (const line of lines) {
            const lineBucket = byLine.get(line)!;

            (['over', 'under'] as const).forEach((side, index) => {
                const prices = providers.map((p) => lineBucket.get(p)?.[side]);
                rows.push({
                    key: `${line}:${side}`,
                    label: `${side === 'over' ? 'Over' : 'Under'} ${line}`,
                    startsLine: index === 0,
                    prices,
                    best: bestPrice(prices),
                    avg: averagePrice(prices),
                });
            });
        }

        return {
            interval_kind: bucket[0].interval_kind,
            result_kind: bucket[0].result_kind,
            providers,
            rows,
        };
    });
};

/* ─────────────── table ─────────────── */

const TotalsTable: React.FC<{
    title: string;
    group: TotalsGroup;
    kellyPath: string;
}> = ({ title, group, kellyPath }) => (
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
                    {group.rows.map((row, index) => (
                        <tr
                            key={row.key}
                            className={`om-tr${
                                row.startsLine && index > 0 ? ' om-tr--line-start' : ''
                            }`}
                        >
                            <th className="om-td om-td--outcome" scope="row">{row.label}</th>
                            <td className="om-td om-td--best">{formatPrice(row.best)}</td>
                            <td className="om-td om-td--avg">{formatPrice(row.avg)}</td>

                            {row.prices.map((price, i) => (
                                <td key={group.providers[i]} className="om-td om-td--cell">
                                    <span
                                        className={[
                                            'om-price',
                                            hasPrice(price) && price === row.best
                                                ? 'om-price--best'
                                                : '',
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

/* ─────────────── component ─────────────── */

export interface LineMarketProps {
    /** Записи одного рынка с линией. */
    odds?: LineOdd[] | null;
    /** Заголовок таблицы: 'Total', 'Team total · Home', … */
    title: string;
    /** Часть ключа React — чтобы таблицы разных рынков не совпали. */
    idPrefix?: string;
    kellyPath?: string;
}

const LineMarket: React.FC<LineMarketProps> = ({
    odds,
    title,
    idPrefix = 'line',
    kellyPath = '/calculators/kelly',
}) => {
    const groups = useMemo(() => groupTotals(odds ?? []), [odds]);

    if (groups.length === 0) return null;

    return (
        <>
            {groups.map((group) => (
                <TotalsTable
                    key={`${idPrefix}:${group.interval_kind}:${group.result_kind}`}
                    title={title}
                    group={group}
                    kellyPath={kellyPath}
                />
            ))}
        </>
    );
};

export default LineMarket;

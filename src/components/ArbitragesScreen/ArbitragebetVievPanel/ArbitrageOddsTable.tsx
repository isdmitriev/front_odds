import React, { useState } from "react";
import { ArrowDownUpIcon, ArrowUpRightIcon } from "./Icons";
import BookIcon from "../BookIcon";
import Section from "./Section";
import { ArbitrageBetLeg, formatPrice } from "./arbitrageFormat";

/*
 * Структурные типы, совпадающие с вашим MarketGroup — импорт модели не нужен,
 * TypeScript примет MarketGroup как есть.
 */
export interface OddsProviderPrice {
    bet_provider: string;
    price: number;
    bet_slip?: string | null;
}

export interface OddsSelection {
    selection_kind: string;
    best: number;
    avg: number;
    prices: OddsProviderPrice[];
}

export interface OddsGroup {
    market_config: string;
    line: number;
    is_player_market?: boolean;
    player?: string | null;
    selections: OddsSelection[];
}

const same = (a?: string | null, b?: string | null) => (a ?? "").toLowerCase() === (b ?? "").toLowerCase();

function PriceCell({ price, highlight }: { price?: OddsProviderPrice; highlight: boolean }) {
    if (!price) return <div className="arl-odds__cell arl-odds__cell--empty">—</div>;
    const cls = `arl-odds__cell${highlight ? " arl-odds__cell--pick" : ""}`;
    const link = price.bet_slip || undefined;

    return link ? (
        <a className={`${cls} arl-odds__cell--link`} href={link} target="_blank" rel="noopener noreferrer">
            <span>{formatPrice(price.price)}</span>
            <ArrowUpRightIcon size={13} className="arl-odds__arrow" />
        </a>
    ) : (
        <div className={cls}>{formatPrice(price.price)}</div>
    );
}

interface Props {
    group: OddsGroup;
    /** Плечи вилки — их ячейки подсвечиваются. */
    legs: ArbitrageBetLeg[];
}

export default function ArbitrageOddsTable({ group, legs }: Props) {
    const [desc, setDesc] = useState(true);
    const sels = group.selections;
    const n = sels.length;

    if (n === 0) {
        return (
            <Section title="Odds">
                <div className="arl-placeholder">No odds data</div>
            </Section>
        );
    }

    // 2 исхода — подписи по центру, иначе — слева
    const centered = n === 2;
    const gridTemplateColumns = centered ? "1fr 88px 1fr" : `88px repeat(${n}, 1fr)`;
    const lineText = group.line ? ` ${group.line}` : "";

    const isLeg = (provider: string, selectionKind: string) =>
        legs.some((l) => same(l.sports_book, provider) && same(l.selection, selectionKind));

    // Букмекеры: объединение по всем исходам, сортировка по первому исходу
    const providers = Array.from(new Set(sels.flatMap((s) => s.prices.map((p) => p.bet_provider))));
    const priceOf = (provider: string, col: number) => sels[col].prices.find((p) => p.bet_provider === provider);
    providers.sort((a, b) => {
        const va = priceOf(a, 0)?.price;
        const vb = priceOf(b, 0)?.price;
        if (va === undefined) return 1;
        if (vb === undefined) return -1;
        return desc ? vb - va : va - vb;
    });

    const row = (key: string, label: React.ReactNode, cells: React.ReactNode[], cls = "") => (
        <div className={`arl-odds__row ${cls}`} style={{ gridTemplateColumns }} key={key}>
            {centered ? (
                <>
                    {cells[0]}
                    <div className="arl-odds__label">{label}</div>
                    {cells[1]}
                </>
            ) : (
                <>
                    <div className="arl-odds__label">{label}</div>
                    {cells}
                </>
            )}
        </div>
    );

    const subtitle = [group.player, group.market_config].filter(Boolean).join(" · ");

    return (
        <Section title="Odds">
            {subtitle && <div className="arl-odds__subtitle">{subtitle}</div>}
            <div className="arl-odds">
                {row(
                    "head",
                    <button
                        type="button"
                        className="arl-odds__sort"
                        onClick={() => setDesc((d) => !d)}
                        title={desc ? "Sort ascending" : "Sort descending"}
                    >
                        <ArrowDownUpIcon size={14} />
                    </button>,
                    sels.map((s, i) => (
                        <div key={i} className="arl-odds__head">
                            {s.selection_kind}
                            {lineText}
                        </div>
                    ))
                )}

                {row(
                    "best",
                    <>Best<br />odds</>,
                    sels.map((s, i) => (
                        <div key={i} className="arl-odds__cell arl-odds__cell--best">
                            {formatPrice(s.best)}
                        </div>
                    ))
                )}

                {row(
                    "avg",
                    <>Avg<br />odds</>,
                    sels.map((s, i) => (
                        <div key={i} className="arl-odds__cell">
                            {formatPrice(s.avg)}
                        </div>
                    ))
                )}

                {providers.map((provider) => {
                    const prices = sels.map((_, col) => priceOf(provider, col));
                    const link = prices.find((p) => p?.bet_slip)?.bet_slip;
                    return row(
                        provider,
                        <span className="arl-odds__book" title={provider}>
                            <BookIcon name={provider} link={link} />
                            <span className="arl-odds__book-name">{provider}</span>
                        </span>,
                        prices.map((p, col) => (
                            <PriceCell key={col} price={p} highlight={isLeg(provider, sels[col].selection_kind)} />
                        ))
                    );
                })}
            </div>
        </Section>
    );
}

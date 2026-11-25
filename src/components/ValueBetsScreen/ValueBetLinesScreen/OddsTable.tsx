import React, { useState } from "react";
import {MarketGroup,ProviderPrice} from "../../../common/ValueBetLines";
import { ArrowDownUpIcon, ArrowUpRightIcon } from "./Icons";
import ProviderLogo from "./ProviderLogo";
import Section from "./Section";
import { EventOddEV, formatOdds } from "../valueBetsFormat";

interface Props {
    group: MarketGroup;
    /** Ставка из stats_ev.best — подсвечиваем её ячейку. */
    best?: EventOddEV | null;
}

const same = (a?: string | null, b?: string | null) => (a ?? "").toLowerCase() === (b ?? "").toLowerCase();

function PriceCell({ price, highlight }: { price?: ProviderPrice; highlight: boolean }) {
    if (!price) return <div className="vbl-odds__cell vbl-odds__cell--empty">—</div>;
    const cls = `vbl-odds__cell${highlight ? " vbl-odds__cell--pick" : ""}`;
    const link = price.bet_slip || undefined;

    return link ? (
        <a className={`${cls} vbl-odds__cell--link`} href={link} target="_blank" rel="noopener noreferrer">
            <span>{formatOdds(price.price)}</span>
            <ArrowUpRightIcon size={13} className="vbl-odds__arrow" />
        </a>
    ) : (
        <div className={cls}>{formatOdds(price.price)}</div>
    );
}

export default function OddsTable({ group, best }: Props) {
    const [desc, setDesc] = useState(true);
    const sels = group.selections;
    const n = sels.length;
    if (n === 0) return null;

    // 2 исхода — подписи по центру (как на макете), иначе — слева
    const centered = n === 2;
    const gridTemplateColumns = centered ? "1fr 88px 1fr" : `88px repeat(${n}, 1fr)`;

    const lineText = group.line ? ` ${group.line}` : "";
    const bestCol = Math.max(0, sels.findIndex((s) => same(s.selection_kind, best?.selection_kind)));

    // Букмекеры: объединение по всем исходам, сортировка по коэффициенту исхода ставки
    const providers = Array.from(new Set(sels.flatMap((s) => s.prices.map((p) => p.bet_provider))));
    const priceOf = (provider: string, col: number) => sels[col].prices.find((p) => p.bet_provider === provider);
    const sortVal = (provider: string) => priceOf(provider, bestCol)?.price;
    providers.sort((a, b) => {
        const va = sortVal(a);
        const vb = sortVal(b);
        if (va === undefined) return 1;
        if (vb === undefined) return -1;
        return desc ? vb - va : va - vb;
    });

    const row = (key: string, label: React.ReactNode, cells: React.ReactNode[], cls = "") => (
        <div className={`vbl-odds__row ${cls}`} style={{ gridTemplateColumns }} key={key}>
            {centered ? (
                <>
                    {cells[0]}
                    <div className="vbl-odds__label">{label}</div>
                    {cells[1]}
                </>
            ) : (
                <>
                    <div className="vbl-odds__label">{label}</div>
                    {cells}
                </>
            )}
        </div>
    );

    const subtitle = [group.player, group.market_config].filter(Boolean).join(" · ");

    return (
        <Section title="Odds">
            {subtitle && <div className="vbl-odds__subtitle">{subtitle}</div>}
            <div className="vbl-odds">
                {row(
                    "head",
                    <button
                        type="button"
                        className="vbl-odds__sort"
                        onClick={() => setDesc((d) => !d)}
                        title={desc ? "Sort ascending" : "Sort descending"}
                    >
                        <ArrowDownUpIcon size={14} />
                    </button>,
                    sels.map((s, i) => (
                        <div key={i} className="vbl-odds__head">
                            {s.selection_kind}
                            {lineText}
                        </div>
                    )),
                    "vbl-odds__row--head"
                )}

                {row(
                    "best",
                    <>Best<br />odds</>,
                    sels.map((s, i) => (
                        <div key={i} className="vbl-odds__cell vbl-odds__cell--best">
                            {formatOdds(s.best)}
                        </div>
                    ))
                )}

                {row(
                    "avg",
                    <>Avg<br />odds</>,
                    sels.map((s, i) => (
                        <div key={i} className="vbl-odds__cell">
                            {formatOdds(s.avg)}
                        </div>
                    ))
                )}

                {providers.map((provider) => {
                    const prices = sels.map((_, col) => priceOf(provider, col));
                    const link = prices.find((p) => p?.bet_slip)?.bet_slip;
                    return row(
                        provider,
                        <span className="vbl-odds__book" title={provider}>
                            <ProviderLogo name={provider} link={link} size={26} />
                            <span className="vbl-odds__book-name">{provider}</span>
                        </span>,
                        prices.map((p, col) => (
                            <PriceCell
                                key={col}
                                price={p}
                                highlight={Boolean(best) && same(provider, best?.provider) && col === bestCol}
                            />
                        ))
                    );
                })}
            </div>
        </Section>
    );
}

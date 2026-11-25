import React, { useState } from "react";
import { ArrowDownUpIcon, ArrowUpRightIcon } from "./Icons";
import Section from "./Section";
import LowHoldBookIcon from "./LowHoldBookIcon";
import { OddsGroup, OddsProviderPrice, same } from "./lowHoldOdds";
import { LowHoldBetLeg, formatLiq, formatPrice } from "./lowHoldFormat";

function PriceCell({ price, highlight }: { price?: OddsProviderPrice; highlight: boolean }) {
    if (!price) return <div className="arl-odds__cell arl-odds__cell--empty">—</div>;
    const cls = `arl-odds__cell${highlight ? " arl-odds__cell--pick" : ""}`;
    const link = price.bet_slip || undefined;

    const content = (
        <span className="lh-odds__val">
            <span>{formatPrice(price.price)}</span>
            {price.liq != null && <span className="lh-odds__liq">Liq {formatLiq(price.liq)}</span>}
            {price.liq == null && price.lim != null && <span className="lh-odds__liq">Lim {formatLiq(price.lim)}</span>}
        </span>
    );

    return link ? (
        <a className={`${cls} arl-odds__cell--link lh-odds__cell`} href={link} target="_blank" rel="noopener noreferrer">
            {content}
            <ArrowUpRightIcon size={13} className="arl-odds__arrow" />
        </a>
    ) : (
        <div className={`${cls} lh-odds__cell`}>{content}</div>
    );
}

interface Props {
    group: OddsGroup;
    /** Плечи low hold — их ячейки подсвечиваются. */
    legs: LowHoldBetLeg[];
}

export default function LowHoldOddsTable({ group, legs }: Props) {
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

    const centered = n === 2;
    const gridTemplateColumns = centered ? "1fr 88px 1fr" : `88px repeat(${n}, 1fr)`;
    const lineText = group.line ? ` ${group.line}` : "";

    const isLeg = (provider: string, selectionKind: string) =>
        legs.some((l) => same(l.bet_provider, provider) && same(l.selection_kind, selectionKind));

    const providers = Array.from(new Set(sels.flatMap((s) => s.prices.map((p) => p.bet_provider))));
    const priceOf = (provider: string, col: number) => sels[col].prices.find((p) => p.bet_provider === provider);
    providers.sort((a, b) => {
        const va = priceOf(a, 0)?.price;
        const vb = priceOf(b, 0)?.price;
        if (va === undefined) return 1;
        if (vb === undefined) return -1;
        return desc ? vb - va : va - vb;
    });

    const row = (key: string, label: React.ReactNode, cells: React.ReactNode[]) => (
        <div className="arl-odds__row" style={{ gridTemplateColumns }} key={key}>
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
                            <LowHoldBookIcon name={provider} link={link} size={28} />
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

import React, { useState } from "react";
import { ArrowDownUpIcon, ArrowUpRightIcon } from "../../common/Icons";
import Section from "../../common/Section";
import { OddsGroup, OddsProviderPrice, OddsSelection, pickColumn, same } from "./middleOdds";
import { MiddleBet, formatPrice, legSelection, providerColor, providerInitials } from "./middleFormat";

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
    bet: MiddleBet;
    /** Линия первого плеча (legs[0]) */
    line1?: OddsGroup[] | null;
    /** Линия второго плеча (legs[1]) */
    line2?: OddsGroup[] | null;
}

/** Таблица из двух линий: колонка плеча 1 — из line1, колонка плеча 2 — из line2. */
export default function MiddleOddsTable({ bet, line1, line2 }: Props) {
    const [desc, setDesc] = useState(true);
    const legs = bet.legs.slice(0, 2);
    const columns: Array<OddsSelection | null> = [pickColumn(line1, legs[0]), pickColumn(line2, legs[1])];

    if (columns.every((c) => !c)) {
        return (
            <Section title="Odds">
                <div className="arl-placeholder">No odds data</div>
            </Section>
        );
    }

    // Букмекеры из обеих колонок; сортировка по первой колонке
    const providers = Array.from(new Set(columns.flatMap((c) => c?.prices.map((p) => p.bet_provider) ?? [])));
    const priceOf = (provider: string, col: number) => columns[col]?.prices.find((p) => p.bet_provider === provider);
    providers.sort((a, b) => {
        const va = priceOf(a, 0)?.price;
        const vb = priceOf(b, 0)?.price;
        if (va === undefined && vb === undefined) return 0;
        if (va === undefined) return 1;
        if (vb === undefined) return -1;
        return desc ? vb - va : va - vb;
    });

    const gridTemplateColumns = "1fr 76px 1fr";
    const row = (key: string, label: React.ReactNode, cells: React.ReactNode[]) => (
        <div className="arl-odds__row" style={{ gridTemplateColumns }} key={key}>
            {cells[0]}
            <div className="arl-odds__label">{label}</div>
            {cells[1]}
        </div>
    );

    const stat = (col: OddsSelection | null, key: "best" | "avg", best: boolean, i: number) =>
        col ? (
            <div key={i} className={`arl-odds__cell${best ? " arl-odds__cell--best" : ""}`}>
                {formatPrice(col[key])}
            </div>
        ) : (
            <div key={i} className="arl-odds__cell arl-odds__cell--empty">—</div>
        );

    return (
        <Section title="Odds">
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
                    legs.map((leg, i) => (
                        <div key={i} className="arl-odds__head">
                            {legSelection(leg)}
                        </div>
                    ))
                )}

                {row("best", <>Best<br />odds</>, columns.map((c, i) => stat(c, "best", true, i)))}
                {row("avg", <>Avg<br />odds</>, columns.map((c, i) => stat(c, "avg", false, i)))}

                {providers.map((provider) =>
                    row(
                        provider,
                        <div
                            title={provider}
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                gap: 3,
                                width: "100%",
                                minWidth: 0,
                            }}
                        >
                            <span className="mid-book__logo mid-book__logo--lg" style={{ background: providerColor(provider) }}>
                                {providerInitials(provider)}
                            </span>
                            <div
                                style={{
                                    maxWidth: "100%",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    fontSize: 10,
                                    fontWeight: 600,
                                    lineHeight: 1.2,
                                    letterSpacing: 0,
                                    textTransform: "none",
                                    color: "var(--vb-muted)",
                                }}
                            >
                                {provider}
                            </div>
                        </div>,
                        legs.map((leg, col) => (
                            <PriceCell key={col} price={priceOf(provider, col)} highlight={same(provider, leg.bet_provider)} />
                        ))
                    )
                )}
            </div>
        </Section>
    );
}

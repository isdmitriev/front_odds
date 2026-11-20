import React from "react";
import Section from "./Section";
import LowHoldBookIcon from "./LowHoldBookIcon";
import { OddsGroup, same } from "./lowHoldOdds";
import { LowHoldBet, LowHoldBetLeg, formatLiq, formatPrice, legSelection } from "./lowHoldFormat";

interface Props {
    leg: LowHoldBetLeg;
    bet: LowHoldBet;
    groups: OddsGroup[];
}

/** Ликвидность по уровням коэффициента для плеча (берётся из odds_lines → prices[].liq). */
export default function LowHoldLiquidity({ leg, bet, groups }: Props) {
    const column = groups.flatMap((g) => g.selections).find((s) => same(s.selection_kind, leg.selection_kind));
    const rows = (column?.prices ?? [])
        .filter((p): p is typeof p & { liq: number } => typeof p.liq === "number" && p.liq > 0)
        .sort((a, b) => b.price - a.price);

    const title = `Liquidity · ${legSelection(leg, bet)}`;

    if (rows.length === 0) {
        return (
            <Section title={title}>
                <div className="arl-placeholder">No liquidity data yet</div>
            </Section>
        );
    }

    const total = rows.reduce((s, r) => s + r.liq, 0);
    // Средний коэффициент, взвешенный по ликвидности
    const average = rows.reduce((s, r) => s + r.price * r.liq, 0) / total;
    const max = Math.max(...rows.map((r) => r.liq));

    return (
        <Section title={title}>
            <div className="lh-liq__summary">
                <div className="lh-liq__stat">
                    <span className="lh-liq__value">{formatPrice(average)}</span>
                    <span className="lh-liq__label">Average</span>
                </div>
                <div className="lh-liq__stat">
                    <span className="lh-liq__value">
                        ${total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="lh-liq__label">Total</span>
                </div>
            </div>

            <div className="lh-liq">
                {rows.map((r, i) => (
                    <div className="lh-liq__row" key={`${r.bet_provider}-${i}`}>
                        <LowHoldBookIcon name={r.bet_provider} link={r.bet_slip} size={22} />
                        <span className="lh-liq__price">{formatPrice(r.price)}</span>
                        <div className="lh-liq__track">
                            <div
                                className={`lh-liq__bar${same(r.bet_provider, leg.bet_provider) ? " lh-liq__bar--pick" : ""}`}
                                style={{ width: `${(r.liq / max) * 100}%` }}
                            />
                        </div>
                        <span className="lh-liq__amount">{formatLiq(r.liq)}</span>
                    </div>
                ))}
            </div>
        </Section>
    );
}

import React from "react";
import BookIcon from "../BookIcon";
import Section from "./Section";
import { ArbitrageBet, legSelection, stakeAmount } from "../arbitrageFormat";

const money = (v: number) => `${v < 0 ? "-" : "+"}$${Math.abs(v).toFixed(2)}`;

const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 6 9 17l-5-5" />
    </svg>
);

/** Высота области столбиков, px */
const CHART_H = 110;
/** Минимальная высота столбика — чтобы в него влезала иконка букмекера */
const MIN_BAR_H = 32;

interface Props {
    arb: ArbitrageBet;
    bank: number;
}

/**
 * Что будет, если сыграет каждый исход:
 *   выигрыш плеча = ставка × (коэф − 1),
 *   итог = выигрыш − ставки остальных плеч.
 */
export default function ArbitrageOutcomes({ arb, bank }: Props) {
    const legs = arb.legs;
    if (legs.length === 0) return null;

    const stakes = legs.map((l) => stakeAmount(bank, l));
    const columns = legs.map((leg, i) => {
        const win = stakes[i] * (leg.price - 1);
        const lost = stakes.reduce((sum, s, j) => (j === i ? sum : sum + s), 0);
        return {
            leg,
            net: win - lost,
            lost,
            bars: legs.map((l, j) => ({ leg: l, value: j === i ? win : -stakes[j] })),
        };
    });

    // Масштаб общий для всех колонок, чтобы столбики можно было сравнивать
    const max = Math.max(1e-9, ...columns.flatMap((c) => c.bars.map((b) => Math.abs(b.value))));
    const h = (v: number) => MIN_BAR_H + (Math.min(Math.abs(v), max) / max) * (CHART_H - MIN_BAR_H);

    return (
        <Section title="Outcomes">
            <div className="arl-outcomes" style={{ gridTemplateColumns: `repeat(${legs.length}, 1fr)` }}>
                {columns.map((col, i) => (
                    <div className="arl-outcome" key={i}>
                        <div className="arl-outcome__head">
                            <span className="arl-outcome__check"><CheckIcon /></span>
                            {legSelection(col.leg)}
                        </div>
                        <div className={`arl-outcome__net${col.net < 0 ? " arl-outcome__net--neg" : ""}`}>
                            {money(col.net)}
                        </div>

                        <div className="arl-outcome__chart" style={{ height: CHART_H }}>
                            {/* Пунктир — уровень проигранных ставок; всё, что выше у зелёного, — прибыль */}
                            {col.lost > 0 && <div className="arl-outcome__line" style={{ bottom: h(col.lost) }} />}
                            {col.bars.map((b, j) => (
                                <div className="arl-barcol" key={j}>
                                    <div
                                        className={`arl-bar ${b.value >= 0 ? "arl-bar--win" : "arl-bar--loss"}`}
                                        style={{ height: h(b.value) }}
                                        title={`${b.leg.sports_book}: ${money(b.value)}`}
                                    >
                                        <span className="arl-bar__icon">
                                            <BookIcon name={b.leg.sports_book} link={b.leg.deep_link} />
                                        </span>
                                    </div>
                                    <span className="arl-outcome__label">{money(b.value)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </Section>
    );
}

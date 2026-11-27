import React from "react";
import Section from "../../common/Section";
import { MiddleBet, MiddleBetLeg, formatUsd0, providerColor, providerInitials, stakeAmount } from "./middleFormat";

const signed = (v: number) => (Math.abs(v) < 0.5 ? "$0" : `${v > 0 ? "+" : ""}${formatUsd0(v)}`);

const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 6 9 17l-5-5" />
    </svg>
);

/** Высота области столбиков, px */
const CHART_H = 110;
/** Минимальная высота столбика — чтобы в него влезала иконка букмекера */
const MIN_BAR_H = 32;

type LegResult = "win" | "lose" | "push";

interface Bar {
    leg: MiddleBetLeg;
    value: number;
    result: LegResult;
}

interface Scenario {
    title: string;
    net: number;
    lost: number;
    bars: Bar[];
}

const isInt = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;

/**
 * Три сценария миддла (банк на всю вилку):
 *   Over hits  — результат выше обеих линий: Over выиграл, Under проиграл;
 *   середина   — есть целое значение строго между линиями → «Both hit» (оба выиграли);
 *                иначе результат ровно на целой линии → «Push» (одно плечо вернулось, другое выиграло);
 *   Under hits — результат ниже обеих линий.
 */
function buildScenarios(bet: MiddleBet, bank: number): Scenario[] {
    const over = bet.legs.find((l) => l.selection_kind === "over") ?? bet.legs[0];
    const under = bet.legs.find((l) => l.selection_kind === "under") ?? bet.legs[1];
    const sO = stakeAmount(over, bank);
    const sU = stakeAmount(under, bank);

    const value = (leg: MiddleBetLeg, stake: number, r: LegResult) =>
        r === "win" ? stake * (leg.price - 1) : r === "lose" ? -stake : 0;

    const make = (title: string, rO: LegResult, rU: LegResult): Scenario => {
        const bars: Bar[] = [
            { leg: over, value: value(over, sO, rO), result: rO },
            { leg: under, value: value(under, sU, rU), result: rU },
        ];
        return {
            title,
            net: bars[0].value + bars[1].value,
            lost: (rO === "lose" ? sO : 0) + (rU === "lose" ? sU : 0),
            bars,
        };
    };

    // Середина
    const lo = over.line;
    const hi = under.line;
    // Есть ли целое значение строго между линиями (например, 171 между 170.5 и 171.5)
    const firstIntAbove = Math.floor(lo) + 1;
    const hasInside = firstIntAbove < hi - 1e-9;
    let middle: Scenario | null = null;
    if (hi > lo && hasInside) middle = make("Both hit", "win", "win");
    else if (isInt(lo) && hi > lo) middle = make("Push", "push", "win"); // ровно на линии Over
    else if (isInt(hi) && hi > lo) middle = make("Push", "win", "push"); // ровно на линии Under

    const list = [make(`${cap(over.selection_kind)} hits`, "win", "lose")];
    if (middle) list.push(middle);
    list.push(make(`${cap(under.selection_kind)} hits`, "lose", "win"));
    return list;
}

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

function Logo({ name }: { name: string }) {
    return (
        <span className="mid-book__logo mid-book__logo--bar" style={{ background: providerColor(name) }} title={name}>
            {providerInitials(name)}
        </span>
    );
}

export default function MiddleOutcomes({ bet, bank }: { bet: MiddleBet; bank: number }) {
    if (bet.legs.length < 2) return null;

    const scenarios = buildScenarios(bet, bank);
    const max = Math.max(1e-9, ...scenarios.flatMap((s) => s.bars.map((b) => Math.abs(b.value))));
    const h = (v: number) => MIN_BAR_H + (Math.min(Math.abs(v), max) / max) * (CHART_H - MIN_BAR_H);

    return (
        <Section title="Outcomes">
            <div className="arl-outcomes" style={{ gridTemplateColumns: `repeat(${scenarios.length}, 1fr)` }}>
                {scenarios.map((sc, i) => (
                    <div className="arl-outcome" key={i}>
                        <div className="arl-outcome__head">
                            <span className="arl-outcome__check"><CheckIcon /></span>
                            {sc.title}
                        </div>
                        <div className={`arl-outcome__net${sc.net < -0.5 ? " arl-outcome__net--neg" : ""}`}>
                            {formatUsd0(sc.net)}
                        </div>

                        <div className="arl-outcome__chart" style={{ height: CHART_H }}>
                            {sc.lost > 0 && <div className="arl-outcome__line" style={{ bottom: h(sc.lost) }} />}
                            {sc.bars.map((b, j) => (
                                <div className="arl-barcol" key={j}>
                                    <div
                                        className={`arl-bar ${
                                            b.result === "win" ? "arl-bar--win" : b.result === "lose" ? "arl-bar--loss" : "mid-bar--push"
                                        }`}
                                        style={{ height: b.result === "push" ? MIN_BAR_H : h(b.value) }}
                                        title={`${b.leg.bet_provider}: ${b.result === "push" ? "push (stake returned)" : signed(b.value)}`}
                                    >
                                        <span className="arl-bar__icon">
                                            <Logo name={b.leg.bet_provider} />
                                        </span>
                                    </div>
                                    <span className="arl-outcome__label">{signed(b.value)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </Section>
    );
}

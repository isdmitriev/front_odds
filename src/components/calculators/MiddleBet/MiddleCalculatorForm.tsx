import React, { useEffect, useState } from "react";
import {
    MiddleBet,
    MiddleBetLeg,
    providerColor,
    providerIconUrl,
    providerInitials,
} from "./middleFormat";
import { ArrowUpRightIcon } from "../../common/Icons";

/* ------------------------------------------------------------------ */
/*  Расчёты                                                            */
/* ------------------------------------------------------------------ */

/** "2,13" и "2.13" → 2.13; пусто или мусор → NaN */
const num = (s: string) => {
    const n = parseFloat(s.trim().replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
};
const fix2 = (n: number) => String(Math.round(n * 100) / 100);
const validOdds = (o: number) => o > 1;
const validStake = (s: number) => s > 0;
const validLine = (l: number) => Number.isFinite(l);
const isInt = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;

const usd = (v: number) => `${v < 0 ? "-" : ""}$${Math.abs(v).toFixed(2)}`;
const signedUsd = (v: number) => `${v >= 0 ? "+" : "-"}$${Math.abs(v).toFixed(2)}`;
const pct = (v: number) => `${v < 0 ? "-" : ""}${Math.abs(v).toFixed(2)}%`;

type Side = { line: string; odds: string; stake: string };

interface Scenario {
    title: string;
    hint: string;
    profit: number;
}

/**
 * Сценарии миддла по линиям:
 *   Over hits  — результат выше обеих линий;
 *   середина   — есть целое строго между линиями → «Both hit» (оба выиграли),
 *                иначе результат ровно на целой линии → «Push» (одно плечо вернулось);
 *   Under hits — результат ниже обеих линий.
 */
function scenarios(lo: number, hi: number, oO: number, oU: number, sO: number, sU: number): Scenario[] {
    const total = sO + sU;
    const winO = sO * oO;
    const winU = sU * oU;
    const list: Scenario[] = [{ title: "Over hits", hint: `Result > ${hi}`, profit: winO - total }];

    if (hi > lo) {
        const firstIntAbove = Math.floor(lo) + 1;
        if (firstIntAbove < hi - 1e-9) {
            list.push({ title: "Both hit", hint: `${lo} < Result < ${hi}`, profit: winO + winU - total });
        } else if (isInt(lo)) {
            list.push({ title: "Push", hint: `Result = ${lo}: Over refunded`, profit: sO + winU - total });
        } else if (isInt(hi)) {
            list.push({ title: "Push", hint: `Result = ${hi}: Under refunded`, profit: winO + sU - total });
        }
    }

    list.push({ title: "Under hits", hint: `Result < ${lo}`, profit: winU - total });
    return list;
}

/* ------------------------------------------------------------------ */

function BookIcon({ name, link }: { name: string; link?: string | null }) {
    const url = providerIconUrl(name, link);
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [url]);

    return url && !failed ? (
        <img className="mid-book__logo mid-book__logo--img" src={url} alt="" onError={() => setFailed(true)} />
    ) : (
        <span className="mid-book__logo" style={{ background: providerColor(name) }}>
            {providerInitials(name)}
        </span>
    );
}

function Book({ leg }: { leg: MiddleBetLeg }) {
    const slip = leg.bet_slip || undefined;
    return (
        <span className="mcc-book">
            <BookIcon name={leg.bet_provider} link={leg.bet_slip} />
            {slip ? (
                <a className="mcc-book__name mcc-book__name--link" href={slip} target="_blank" rel="noopener noreferrer">
                    {leg.bet_provider}
                    <ArrowUpRightIcon size={12} />
                </a>
            ) : (
                <span className="mcc-book__name">{leg.bet_provider}</span>
            )}
        </span>
    );
}

/** Что передаётся в onAddToTracker */
export interface MiddleCalculatorResult {
    bet: MiddleBet | null;
    over: { line: number; odds: number; stake: number; payout: number };
    under: { line: number; odds: number; stake: number; payout: number };
    totalStake: number;
    totalPayout: number;
    profit: number;
    scenarios: Scenario[];
}

interface Props {
    /** Миддл из стора. Не передан — пустой калькулятор, линии вводятся вручную. */
    bet?: MiddleBet | null;
    /** Банк для начальных сумм (на всю вилку). */
    bank?: number;
    /** Кнопка «Add to Bet Tracker». Не передан — кнопка-заглушка. */
    onAddToTracker?: (result: MiddleCalculatorResult) => void;
}

export default function MiddleCalculatorForm({ bet, bank = 100, onAddToTracker }: Props) {
    const overLeg = bet?.legs.find((l) => l.selection_kind === "over") ?? bet?.legs[0] ?? null;
    const underLeg = bet?.legs.find((l) => l.selection_kind === "under") ?? bet?.legs[1] ?? null;
    const manual = !overLeg || !underLeg;

    const initial = (): [Side, Side] =>
        manual
            ? [
                  { line: "", odds: "", stake: "100" },
                  { line: "", odds: "", stake: "100" },
              ]
            : [
                  { line: String(overLeg!.line), odds: String(overLeg!.price), stake: fix2(bank * overLeg!.stake_fraction) },
                  { line: String(underLeg!.line), odds: String(underLeg!.price), stake: fix2(bank * underLeg!.stake_fraction) },
              ];

    const [sides, setSides] = useState<[Side, Side]>(initial);
    const set = (i: 0 | 1, key: keyof Side, value: string) =>
        setSides((prev) => {
            const next: [Side, Side] = [{ ...prev[0] }, { ...prev[1] }];
            next[i][key] = value;
            return next;
        });

    // Числа
    const lo = num(sides[0].line);
    const hi = num(sides[1].line);
    const oO = num(sides[0].odds);
    const oU = num(sides[1].odds);
    const sO = num(sides[0].stake);
    const sU = num(sides[1].stake);

    const oddsOk = [oO, oU].map(validOdds);
    const stakesOk = [sO, sU].map(validStake);
    const linesOk = validLine(lo) && validLine(hi);
    const allValid = oddsOk.every(Boolean) && stakesOk.every(Boolean);

    const payouts = [oddsOk[0] && stakesOk[0] ? sO * oO : NaN, oddsOk[1] && stakesOk[1] ? sU * oU : NaN];
    const totalStake = (stakesOk[0] ? sO : 0) + (stakesOk[1] ? sU : 0);

    // Итоги как у OddsJam: Total Payout — среднее выплат, % прибыли — от Total Payout
    const totalPayout = allValid ? (payouts[0] + payouts[1]) / 2 : NaN;
    const profit = totalPayout - totalStake;
    const profitPct = (profit / totalPayout) * 100;

    const scens = allValid && linesOk ? scenarios(lo, hi, oO, oU, sO, sU) : [];
    const noWindow = allValid && linesOk && hi <= lo;

    const title = bet ? bet.event_name || `${bet.home_team} vs ${bet.away_team}` : "Middle Calculator";
    const sub = bet
        ? [bet.player, bet.market_kind, bet.interval_kind, bet.result_kind].filter(Boolean).join(" · ")
        : "Enter both lines, odds and stakes";

    const colTitle = (i: 0 | 1) => {
        const kind = i === 0 ? "Over" : "Under";
        return linesOk || !manual ? `${kind} ${sides[i].line}` : kind;
    };

    const addToTracker = () => {
        if (!onAddToTracker || !allValid || !linesOk) return;
        onAddToTracker({
            bet: bet ?? null,
            over: { line: lo, odds: oO, stake: sO, payout: payouts[0] },
            under: { line: hi, odds: oU, stake: sU, payout: payouts[1] },
            totalStake,
            totalPayout,
            profit,
            scenarios: scens,
        });
    };

    const posNeg = (v: number) => (Number.isNaN(v) ? "" : v >= 0 ? " mcc-pos" : " mcc-neg");

    return (
        <section className="mcc-card">
            <header className="mcc-head">
                <h2 className="mcc-title">{title}</h2>
                <div className="mcc-sub">{sub}</div>
            </header>

            <div className="mcc-grid">
                {/* Заголовки колонок / Books */}
                <div className="mcc-label">{manual ? "" : "Books"}</div>
                {([0, 1] as const).map((i) => (
                    <div className="mcc-colhead" key={`h${i}`}>
                        <span className="mcc-colhead__selection">{colTitle(i)}</span>
                        {!manual && <Book leg={i === 0 ? overLeg! : underLeg!} />}
                    </div>
                ))}

                {/* Линии — только в пустом калькуляторе */}
                {manual && (
                    <>
                        <div className="mcc-label">Line</div>
                        {([0, 1] as const).map((i) => (
                            <label
                                key={`l${i}`}
                                className={`mcc-input${sides[i].line && !validLine(num(sides[i].line)) ? " mcc-input--error" : ""}`}
                            >
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    placeholder={i === 0 ? "159" : "159.5"}
                                    aria-label={`${i === 0 ? "Over" : "Under"} line`}
                                    value={sides[i].line}
                                    onChange={(e) => set(i, "line", e.target.value)}
                                />
                            </label>
                        ))}
                    </>
                )}

                <div className="mcc-label">Odds</div>
                {([0, 1] as const).map((i) => (
                    <label
                        key={`o${i}`}
                        className={`mcc-input${sides[i].odds && !oddsOk[i] ? " mcc-input--error" : ""}`}
                    >
                        <input
                            type="text"
                            inputMode="decimal"
                            placeholder="2.00"
                            aria-label={`${i === 0 ? "Over" : "Under"} odds`}
                            value={sides[i].odds}
                            onChange={(e) => set(i, "odds", e.target.value)}
                        />
                    </label>
                ))}

                <div className="mcc-label">Stake</div>
                {([0, 1] as const).map((i) => (
                    <label
                        key={`s${i}`}
                        className={`mcc-input${sides[i].stake && !stakesOk[i] ? " mcc-input--error" : ""}`}
                    >
                        <span className="mcc-input__cur">$</span>
                        <input
                            type="text"
                            inputMode="decimal"
                            aria-label={`${i === 0 ? "Over" : "Under"} stake`}
                            value={sides[i].stake}
                            onChange={(e) => set(i, "stake", e.target.value)}
                        />
                    </label>
                ))}

                <div className="mcc-label">Payout</div>
                {payouts.map((p, i) => (
                    <div className="mcc-input mcc-input--readonly" key={`p${i}`}>
                        <span className="mcc-input__cur">$</span>
                        <span>{Number.isNaN(p) ? "—" : p.toFixed(2)}</span>
                    </div>
                ))}
            </div>

            {/* Итоги — как у OddsJam */}
            <div className="mcc-totals">
                <div className="mcc-stat">
                    <span className="mcc-stat__label">Total Stake</span>
                    <span className="mcc-stat__value">{usd(totalStake)}</span>
                </div>
                <div className="mcc-stat">
                    <span className="mcc-stat__label">Total Payout</span>
                    <span className="mcc-stat__value">{allValid ? usd(totalPayout) : "—"}</span>
                </div>
                <div className="mcc-divider" />
                <div className="mcc-stat">
                    <span className="mcc-stat__label">Profit{allValid ? ` (${pct(profitPct)})` : ""}</span>
                    <span className={`mcc-stat__value${allValid ? posNeg(profit) : ""}`}>{allValid ? usd(profit) : "—"}</span>
                </div>
            </div>

            {/* Сценарии миддла */}
            <div className="mcc-scenarios">
                {scens.length > 0 ? (
                    scens.map((s) => (
                        <div className={`mcc-scenario${s.title !== "Over hits" && s.title !== "Under hits" ? " mcc-scenario--middle" : ""}`} key={s.title}>
                            <span className="mcc-scenario__title">{s.title}</span>
                            <span className={`mcc-scenario__value${posNeg(s.profit)}`}>{signedUsd(s.profit)}</span>
                            <span className="mcc-scenario__hint">{s.hint}</span>
                        </div>
                    ))
                ) : (
                    <div className="mcc-scenarios__empty">
                        {noWindow
                            ? "Under line must be above Over line to form a middle"
                            : "Fill in lines, odds and stakes to see the outcomes"}
                    </div>
                )}
            </div>

            <div className="mcc-actions">
                <button type="button" className="mcc-btn mcc-btn--ghost" onClick={() => setSides(initial())}>
                    Reset
                </button>
                <button
                    type="button"
                    className="mcc-btn mcc-btn--primary"
                    onClick={addToTracker}
                    disabled={!allValid || !linesOk}
                >
                    Add to Bet Tracker
                </button>
            </div>
        </section>
    );
}

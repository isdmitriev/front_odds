import React, { useState } from "react";
import { ArrowUpRightIcon } from "./Icons";
import {
    BANK,
    LowHoldBet,
    LowHoldBetLeg,
    balance,
    fix2,
    legSelection,
    num,
    pct,
    usd,
    validOdds,
    validStake,
} from "./lowHoldCalc";

interface LegInput {
    odds: string;
    stake: string;
}

/** Перераспределить текущую общую сумму под равную выплату. */
function rebalanceTotal(legs: LegInput[]): LegInput[] {
    const odds = legs.map((l) => num(l.odds));
    if (!odds.every(validOdds)) return legs;
    const total = legs.reduce((s, l) => s + (validStake(num(l.stake)) ? num(l.stake) : 0), 0);
    if (!validStake(total)) return legs;
    const stakes = balance(odds, total);
    return legs.map((l, i) => ({ ...l, stake: fix2(stakes[i]) }));
}

const initialLegs = (bet: LowHoldBet): LegInput[] =>
    bet.legs.map((l) => ({ odds: String(l.price), stake: fix2((BANK * l.stake_percent) / 100) }));

/** Что передаётся в onAddToTracker */
export interface HoldCalculatorResult {
    bet: LowHoldBet;
    legs: Array<{ leg: LowHoldBetLeg; odds: number; stake: number; payout: number }>;
    totalStake: number;
    totalPayout: number;
    profit: number;
}

function Books({ leg }: { leg: LowHoldBetLeg }) {
    const slip = leg.bet_slip || undefined;
    const alts = leg.alt_providers ?? [];

    return (
        <div className="lhc-books">
            {slip ? (
                <a className="lhc-books__main lhc-books__main--link" href={slip} target="_blank" rel="noopener noreferrer">
                    {leg.bet_provider}
                    <ArrowUpRightIcon size={12} />
                </a>
            ) : (
                <span className="lhc-books__main">{leg.bet_provider}</span>
            )}
            {alts.length > 0 && <span className="lhc-books__alts">{alts.join(", ")}</span>}
        </div>
    );
}

interface Props {
    bet: LowHoldBet;
    /** Кнопка «Add to Bet Tracker». Не передан — кнопка-заглушка. */
    onAddToTracker?: (result: HoldCalculatorResult) => void;
}

export default function FullHoldCalculator({ bet, onAddToTracker }: Props) {
    const [legs, setLegs] = useState<LegInput[]>(() => rebalanceTotal(initialLegs(bet)));
    const [auto, setAuto] = useState(true);

    // Коэффициент: при Auto-balance общая сумма сохраняется и перераспределяется
    const setOdds = (i: number, value: string) =>
        setLegs((prev) => {
            const next = prev.map((l, j) => (j === i ? { ...l, odds: value } : l));
            return auto ? rebalanceTotal(next) : next;
        });

    // Сумма: при Auto-balance остальные плечи подстраиваются под выплату этого плеча
    const setStake = (i: number, value: string) =>
        setLegs((prev) => {
            const next = prev.map((l, j) => (j === i ? { ...l, stake: value } : l));
            if (!auto) return next;
            const odds = next.map((l) => num(l.odds));
            const stake = num(value);
            if (!odds.every(validOdds) || !validStake(stake)) return next;
            const payout = stake * odds[i];
            return next.map((l, j) => (j === i ? l : { ...l, stake: fix2(payout / odds[j]) }));
        });

    const toggleAuto = () => {
        if (!auto) setLegs((prev) => rebalanceTotal(prev));
        setAuto((a) => !a);
    };

    const reset = () => setLegs(auto ? rebalanceTotal(initialLegs(bet)) : initialLegs(bet));

    // Итоги — как у OddsJam: Total Payout = среднее выплат, % прибыли — от Total Payout
    const odds = legs.map((l) => num(l.odds));
    const stakes = legs.map((l) => num(l.stake));
    const allValid = odds.every(validOdds) && stakes.every(validStake);
    const payouts = legs.map((_, i) => (validOdds(odds[i]) && validStake(stakes[i]) ? stakes[i] * odds[i] : NaN));
    const totalStake = stakes.reduce((s, x) => s + (validStake(x) ? x : 0), 0);
    const totalPayout = allValid ? payouts.reduce((s, p) => s + p, 0) / payouts.length : NaN;
    const profit = totalPayout - totalStake;
    const profitPct = (profit / totalPayout) * 100;

    const details = [bet.market_kind, bet.interval_kind, bet.result_kind].filter(Boolean).join(" · ");
    const gridTemplateColumns = `90px repeat(${legs.length}, minmax(0, 1fr))`;
    const profitCls = !allValid ? "" : profit >= 0 ? " lhc-pos" : " lhc-neg";

    const addToTracker = () => {
        if (!onAddToTracker || !allValid) return;
        onAddToTracker({
            bet,
            legs: bet.legs.map((leg, i) => ({ leg, odds: odds[i], stake: stakes[i], payout: payouts[i] })),
            totalStake,
            totalPayout,
            profit,
        });
    };

    return (
        <section className="lhc-card">
            <header className="lhc-head">
                <h2 className="lhc-title">{bet.event_name || `${bet.home_team_name} vs ${bet.away_team_name}`}</h2>
                <div className="lhc-sub">{details}</div>
            </header>

            <div className="lhc-grid" style={{ gridTemplateColumns }}>
                {/* Books */}
                <div className="lhc-label lhc-label--top">Books</div>
                {bet.legs.map((leg, i) => (
                    <div className="lhc-leghead" key={`b${i}`}>
                        <div className="lhc-leghead__selection">{legSelection(leg, bet)}</div>
                        <Books leg={leg} />
                    </div>
                ))}

                {/* Odds */}
                <div className="lhc-label">Odds</div>
                {legs.map((l, i) => (
                    <label className={`lhc-input${validOdds(odds[i]) ? "" : " lhc-input--error"}`} key={`o${i}`}>
                        <input
                            type="text"
                            inputMode="decimal"
                            aria-label={`Odds ${i + 1}`}
                            value={l.odds}
                            onChange={(e) => setOdds(i, e.target.value)}
                        />
                    </label>
                ))}

                {/* Stake */}
                <div className="lhc-label">Stake</div>
                {legs.map((l, i) => (
                    <label className={`lhc-input${validStake(stakes[i]) ? "" : " lhc-input--error"}`} key={`s${i}`}>
                        <span className="lhc-input__cur">$</span>
                        <input
                            type="text"
                            inputMode="decimal"
                            aria-label={`Stake ${i + 1}`}
                            value={l.stake}
                            onChange={(e) => setStake(i, e.target.value)}
                        />
                    </label>
                ))}

                {/* Payout */}
                <div className="lhc-label">Payout</div>
                {payouts.map((p, i) => (
                    <div className="lhc-input lhc-input--readonly" key={`p${i}`}>
                        <span className="lhc-input__cur">$</span>
                        <span>{Number.isNaN(p) ? "—" : p.toFixed(2)}</span>
                    </div>
                ))}
            </div>

            <div className="lhc-footer">
                <button
                    type="button"
                    className={`lhc-switch${auto ? " lhc-switch--on" : ""}`}
                    onClick={toggleAuto}
                    aria-pressed={auto}
                    title="Keep the payout equal for every outcome"
                >
                    <span className="lhc-switch__track">
                        <span className="lhc-switch__thumb" />
                    </span>
                    Auto-balance
                </button>

                <div className="lhc-totals">
                    <div className="lhc-stat">
                        <span className="lhc-stat__label">Total Stake</span>
                        <span className="lhc-stat__value">{usd(totalStake)}</span>
                    </div>
                    <div className="lhc-stat">
                        <span className="lhc-stat__label">Total Payout</span>
                        <span className="lhc-stat__value">{allValid ? usd(totalPayout) : "—"}</span>
                    </div>
                    <div className="lhc-divider" />
                    <div className="lhc-stat">
                        <span className="lhc-stat__label">Profit{allValid ? ` (${pct(profitPct)})` : ""}</span>
                        <span className={`lhc-stat__value${profitCls}`}>{allValid ? usd(profit) : "—"}</span>
                    </div>
                </div>
            </div>

            <div className="lhc-actions">
                <button type="button" className="lhc-btn lhc-btn--ghost" onClick={reset}>
                    Reset
                </button>
                <button type="button" className="lhc-btn lhc-btn--primary" onClick={addToTracker} disabled={!allValid}>
                    Add to Bet Tracker
                </button>
            </div>
        </section>
    );
}

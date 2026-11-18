import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeftIcon } from "../../ArbitragesScreen/ArbitragebetVievPanel/Icons";
import BookIcon from "../../ArbitragesScreen/BookIcon";
import {
    ArbitrageBet,
    ArbitrageBetLeg,
    formatUsd,
    legSelection,
} from "../../ArbitragesScreen/ArbitragebetVievPanel/arbitrageFormat";
import "../../ArbitragesScreen/ValueBets.css";
import "../../ArbitragesScreen/ArbitragebetVievPanel/ArbitrageLines.css";
import "./ArbitrageCalculator.css";

/* ------------------------------------------------------------------ */
/*  Расчёты                                                            */
/* ------------------------------------------------------------------ */

interface LegInput {
    odds: string;
    stake: string;
}

/** "1,5" и "1.5" → 1.5; пусто или мусор → NaN */
const num = (s: string) => {
    const n = parseFloat(s.replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
};

/** Округление до центов без лишних нулей: 100 → "100", 23.0769 → "23.08" */
const fix2 = (n: number) => String(Math.round(n * 100) / 100);

const validOdds = (o: number) => o > 1;
const validStake = (s: number) => s > 0;

/** Разбить сумму так, чтобы выплата по любому исходу была одинаковой. */
function balance(odds: number[], total: number): number[] {
    const inv = odds.map((o) => 1 / o);
    const sum = inv.reduce((a, b) => a + b, 0);
    return inv.map((x) => (total * x) / sum);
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

const initialLegs = (arb: ArbitrageBet, bank: number): LegInput[] =>
    arb.legs.map((l) => ({ odds: String(l.price), stake: fix2((bank * l.stake_percent) / 100) }));

const signedUsd = (v: number) => `${v >= 0 ? "+" : "-"}$${Math.abs(v).toFixed(2)}`;
const pct = (v: number) => `${v >= 0 ? "" : "-"}${Math.abs(v).toFixed(2)}%`;

/* ------------------------------------------------------------------ */

/** Что передаётся в onAddToTracker */
export interface CalculatorResult {
    arbitrage: ArbitrageBet;
    legs: Array<{ leg: ArbitrageBetLeg; odds: number; stake: number; payout: number; profit: number }>;
    totalStake: number;
    minProfit: number;
    maxProfit: number;
}

interface Props {
    arbitrage?: ArbitrageBet | null;
    /** Списки ещё грузятся — показывается скелетон. */
    loading?: boolean;
    /** Начальный банк (общая сумма на вилку). */
    bank?: number;
    /** Кнопка «Add to Bet Tracker». Не передан — кнопка-заглушка. */
    onAddToTracker?: (result: CalculatorResult) => void;
}

export default function ArbitrageCalculator({ arbitrage, loading = false, bank = 100, onAddToTracker }: Props) {
    const navigate = useNavigate();

    return (
        <div className="vb-page arc-page">
            <div className="arl-topbar">
                <button type="button" className="arl-back" onClick={() => navigate(-1)}>
                    <ChevronLeftIcon size={16} />
                    Back
                </button>
            </div>

            {loading ? (
                <div className="arl-card vb-row--skeleton" style={{ minHeight: 420 }} aria-busy="true" />
            ) : !arbitrage ? (
                <div className="vb-empty">Arbitrage not found</div>
            ) : (
                // key — при смене вилки поля сбрасываются
                <CalculatorBody key={arbitrage.id} arb={arbitrage} bank={bank} onAddToTracker={onAddToTracker} />
            )}
        </div>
    );
}

function CalculatorBody({
    arb,
    bank,
    onAddToTracker,
}: {
    arb: ArbitrageBet;
    bank: number;
    onAddToTracker?: (result: CalculatorResult) => void;
}) {
    // Auto-balance включён по умолчанию — сразу выравниваем выплаты
    const [legs, setLegs] = useState<LegInput[]>(() => rebalanceTotal(initialLegs(arb, bank)));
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

    const reset = () => setLegs(auto ? rebalanceTotal(initialLegs(arb, bank)) : initialLegs(arb, bank));

    // Итоги
    const odds = legs.map((l) => num(l.odds));
    const stakes = legs.map((l) => num(l.stake));
    const allValid = odds.every(validOdds) && stakes.every(validStake);
    const totalStake = stakes.reduce((s, x) => s + (validStake(x) ? x : 0), 0);
    const payouts = legs.map((_, i) => (validOdds(odds[i]) && validStake(stakes[i]) ? stakes[i] * odds[i] : NaN));
    const profits = payouts.map((p) => p - totalStake);
    const minProfit = allValid ? Math.min(...profits) : NaN;
    const maxProfit = allValid ? Math.max(...profits) : NaN;
    // Суммы округлены до центов, поэтому выплаты могут отличаться на пару центов
    const equal = allValid && Math.abs(maxProfit - minProfit) < 0.05;

    const details = [arb.player, arb.market_kind, arb.interval_kind, arb.result_kind].filter(Boolean).join(" · ");
    const gridTemplateColumns = `110px repeat(${legs.length}, minmax(0, 1fr))`;

    const addToTracker = () => {
        if (!onAddToTracker || !allValid) return;
        onAddToTracker({
            arbitrage: arb,
            legs: arb.legs.map((leg, i) => ({
                leg,
                odds: odds[i],
                stake: stakes[i],
                payout: payouts[i],
                profit: profits[i],
            })),
            totalStake,
            minProfit,
            maxProfit,
        });
    };

    const profitCls = (v: number) => (Number.isNaN(v) ? "" : v >= 0 ? " arc-pos" : " arc-neg");

    return (
        <section className="arl-card arc-card">
            <header className="arc-head">
                <h2 className="arc-title">{arb.event_name || `${arb.home_team} vs ${arb.away_team}`}</h2>
                <div className="arc-sub">
                    {arb.is_live && <span className="arb-live">LIVE</span>}
                    {details}
                </div>
            </header>

            <div className="arc-grid" style={{ gridTemplateColumns }}>
                {/* Books */}
                <div className="arc-label">Books</div>
                {arb.legs.map((leg, i) => (
                    <div className="arc-book" key={`b${i}`} title={leg.sports_book}>
                        <BookIcon name={leg.sports_book} link={leg.deep_link} />
                        <div className="arc-book__text">
                            <span className="arc-book__selection">{legSelection(leg)}</span>
                            <span className="arc-book__name">{leg.sports_book}</span>
                        </div>
                    </div>
                ))}

                {/* Odds */}
                <div className="arc-label">Odds</div>
                {legs.map((l, i) => (
                    <label className={`arc-input${validOdds(odds[i]) ? "" : " arc-input--error"}`} key={`o${i}`}>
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
                <div className="arc-label">Stake</div>
                {legs.map((l, i) => (
                    <label className={`arc-input${validStake(stakes[i]) ? "" : " arc-input--error"}`} key={`s${i}`}>
                        <span className="arc-input__cur">$</span>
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
                <div className="arc-label">Payout</div>
                {payouts.map((p, i) => (
                    <div className="arc-input arc-input--readonly" key={`p${i}`}>
                        <span className="arc-input__cur">$</span>
                        <span>{Number.isNaN(p) ? "—" : p.toFixed(2)}</span>
                    </div>
                ))}

                {/* Profit по исходу */}
                <div className="arc-label">If wins</div>
                {profits.map((p, i) => (
                    <div className={`arc-profit${profitCls(p)}`} key={`r${i}`}>
                        {Number.isNaN(p) || !allValid ? "—" : (
                            <>
                                {signedUsd(p)} <span className="arc-profit__pct">({pct((p / totalStake) * 100)})</span>
                            </>
                        )}
                    </div>
                ))}
            </div>

            <div className="arc-footer">
                <button
                    type="button"
                    className={`arc-switch${auto ? " arc-switch--on" : ""}`}
                    onClick={toggleAuto}
                    aria-pressed={auto}
                    title="Keep the payout equal for every outcome"
                >
                    <span className="arc-switch__track">
                        <span className="arc-switch__thumb" />
                    </span>
                    Auto-balance
                </button>

                <div className="arc-totals">
                    <div className="arc-stat">
                        <span className="arc-stat__label">Total Stake</span>
                        <span className="arc-stat__value">{formatUsd(totalStake)}</span>
                    </div>
                    <div className="arc-divider" />
                    {equal ? (
                        <div className="arc-stat">
                            <span className="arc-stat__label">Profit ({pct((minProfit / totalStake) * 100)})</span>
                            <span className={`arc-stat__value${profitCls(minProfit)}`}>{signedUsd(minProfit)}</span>
                        </div>
                    ) : (
                        <>
                            <div className="arc-stat">
                                <span className="arc-stat__label">
                                    Guaranteed{allValid ? ` (${pct((minProfit / totalStake) * 100)})` : ""}
                                </span>
                                <span className={`arc-stat__value${profitCls(minProfit)}`}>
                                    {allValid ? signedUsd(minProfit) : "—"}
                                </span>
                            </div>
                            <div className="arc-stat">
                                <span className="arc-stat__label">
                                    Max{allValid ? ` (${pct((maxProfit / totalStake) * 100)})` : ""}
                                </span>
                                <span className={`arc-stat__value${profitCls(maxProfit)}`}>
                                    {allValid ? signedUsd(maxProfit) : "—"}
                                </span>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <div className="arc-actions">
                <button type="button" className="arc-btn arc-btn--ghost" onClick={reset}>
                    Reset
                </button>
                <button
                    type="button"
                    className="arc-btn arc-btn--primary"
                    onClick={addToTracker}
                    disabled={!allValid}
                >
                    Add to Bet Tracker
                </button>
            </div>
        </section>
    );
}

import React, { useState } from "react";
import { holdPercent, num, pct, validOdds } from "./lowHoldCalc";

const PLACEHOLDER = "2.2";

/** Простой калькулятор hold: 2 или 3 коэффициента → hold %. */
export default function SimpleHoldCalculator() {
    const [odds, setOdds] = useState<string[]>(["", ""]);

    const values = odds.map(num);
    const filled = odds.map((o) => o.trim() !== "");
    const complete = values.every(validOdds);
    const hold = complete ? holdPercent(values) : NaN;
    const isArb = complete && hold < 0;

    const setAt = (i: number, v: string) => setOdds((prev) => prev.map((o, j) => (j === i ? v : o)));

    return (
        <section className="lhc-card lhc-simple">
            {odds.map((o, i) => (
                <div className="lhc-simple__row" key={i}>
                    <label className="lhc-simple__label" htmlFor={`hold-odds-${i}`}>
                        Bet #{i + 1} Odds
                    </label>
                    <div className={`lhc-input lhc-simple__input${filled[i] && !validOdds(values[i]) ? " lhc-input--error" : ""}`}>
                        <input
                            id={`hold-odds-${i}`}
                            type="text"
                            inputMode="decimal"
                            placeholder={PLACEHOLDER}
                            value={o}
                            onChange={(e) => setAt(i, e.target.value)}
                        />
                    </div>
                    {i === 2 ? (
                        <button
                            type="button"
                            className="lhc-simple__remove"
                            onClick={() => setOdds((prev) => prev.slice(0, 2))}
                            aria-label="Remove bet #3"
                            title="Remove"
                        >
                            ×
                        </button>
                    ) : (
                        <span className="lhc-simple__remove lhc-simple__remove--none" />
                    )}
                </div>
            ))}

            {odds.length < 3 && (
                <button type="button" className="lhc-simple__add" onClick={() => setOdds((prev) => [...prev, ""])}>
                    + Bet #3
                </button>
            )}

            <div className="lhc-simple__result">
                <span className="lhc-stat__label">Hold %</span>
                <span className={`lhc-simple__hold${isArb ? " lhc-pos" : ""}`}>
                    {complete ? pct(hold) : "0.00%"}
                </span>
                {isArb && <span className="lhc-simple__note">Arbitrage</span>}
            </div>
        </section>
    );
}

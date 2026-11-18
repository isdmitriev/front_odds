import React from "react";
import {EventEVAnalys} from "../../../common/ValueBetLines";
import ProviderLogo from "./ProviderLogo";
import Section from "./Section";
import { formatOdds } from "../valueBetsFormat";

/** ev_value приходит в процентах (10.9 → 10.90%). */
const formatEvValue = (v: number) => `${v.toFixed(2)}%`;

export default function EvAnalysis({ stats }: { stats: EventEVAnalys[] }) {
    if (stats.length === 0) return null;

    const rows = [...stats].sort((a, b) => b.ev_value - a.ev_value);
    const max = rows[0].ev_value;
    const min = rows[rows.length - 1].ev_value;
    const range = max - min;

    return (
        <Section title="EV Analysis">
            <div className="vbl-ev">
                {rows.map((s, i) => {
                    // Длина полосы — положение между минимумом и максимумом
                    const width = range > 0 ? ((s.ev_value - min) / range) * 100 : 100;
                    const positive = s.ev_value > 0;
                    const link = s.deep_link || undefined;
                    const badge = (
                        <>
                            <ProviderLogo name={s.provider} link={s.deep_link} size={20} />
                            <span>{formatOdds(s.ev_price)}</span>
                        </>
                    );

                    return (
                        <div className="vbl-ev__row" key={`${s.provider}-${i}`}>
                            <span className={`vbl-ev__value${positive ? " vbl-ev__value--pos" : ""}`}>
                                {formatEvValue(s.ev_value)}
                            </span>
                            <div className="vbl-ev__track">
                                <div
                                    className={`vbl-ev__bar${positive ? " vbl-ev__bar--pos" : ""}`}
                                    style={{ width: `${width}%` }}
                                />
                            </div>
                            {link ? (
                                <a className="vbl-badge" href={link} target="_blank" rel="noopener noreferrer" title={s.provider}>
                                    {badge}
                                </a>
                            ) : (
                                <span className="vbl-badge" title={s.provider}>
                                    {badge}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </Section>
    );
}

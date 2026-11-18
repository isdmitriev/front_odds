import React from "react";
import { ArrowUpRightIcon, CubeIcon, LeagueIcon } from "./Icons";
import ProviderLogo from "./ProviderLogo";
import {
    EventOddEV,
    formatEv,
    formatMoney,
    formatOdds,
    formatProb,
    formatSelection,
    formatStart,
    probPercent,
} from "../valueBetsFormat";

export const formatUsd2 = (v: number) => `$${v.toFixed(2)}`;

/** Шапка: EV, вероятность, событие, рынок и плашка ставки. */
export function BetHeader({ bet }: { bet: EventOddEV }) {
    const sel = formatSelection(bet);
    const probHigh = probPercent(bet.true_prob_1xbet) >= 50;
    const link = bet.book_link || undefined;

    const book = (
        <>
            <ProviderLogo name={bet.provider} link={bet.book_link} size={26} />
            <span className="vbl-pill__odds">{formatOdds(bet.price_other)}</span>
            {link && <ArrowUpRightIcon size={13} />}
        </>
    );

    return (
        <section className="vbl-card vbl-header">
            <div className="vbl-header__top">
                <div className="vbl-header__ev">
                    <span className="vbl-header__ev-value">{formatEv(bet.ev)}</span>
                    <span
                        className={`vb-prob ${probHigh ? "vb-prob--high" : "vb-prob--low"}`}
                        title="True probability (1xbet)"
                    >
                        <CubeIcon size={12} />
                        {formatProb(bet.true_prob_1xbet)}
                    </span>
                </div>
                <div className="vbl-header__when">
                    <span className="vbl-dot" aria-hidden="true" />
                    <span className="vbl-header__time">{formatStart(bet.start_time)}</span>
                    <span className="vbl-header__event">{bet.event_name}</span>
                </div>
            </div>

            <div className="vbl-header__league">
                <LeagueIcon size={13} />
                {bet.league_name}
            </div>
            <div className="vbl-header__market">
                <span className="vbl-header__title">{sel.market}</span>
                {sel.details && <span className="vbl-header__details">{sel.details}</span>}
            </div>

            <div className="vbl-pill">
                <div className="vbl-pill__pick">
                    {sel.player && <span className="vbl-pill__player">{sel.player}</span>}
                    <span>{sel.pick}</span>
                </div>
                <div className="vbl-pill__right">
                    {bet.sum != null && <span className="vbl-pill__sum">{formatMoney(bet.sum)}</span>}
                    {link ? (
                        <a className="vbl-pill__book" href={link} target="_blank" rel="noopener noreferrer" title={bet.provider}>
                            {book}
                        </a>
                    ) : (
                        <span className="vbl-pill__book" title={bet.provider}>
                            {book}
                        </span>
                    )}
                </div>
            </div>
        </section>
    );
}

/** «To win»: sum × (price − 1). Не показывается, если sum нет. */
export function ToWin({ bet }: { bet: EventOddEV }) {
    if (bet.sum == null) return null;
    return (
        <section className="vbl-card vbl-towin">
            <div className="vbl-towin__value">{formatUsd2(bet.sum * (bet.price_other - 1))}</div>
            <div className="vbl-towin__label">To win</div>
        </section>
    );
}

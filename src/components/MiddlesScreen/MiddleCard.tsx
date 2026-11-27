import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRightIcon, LeagueIcon, PlusCircleIcon } from "../common/Icons";
import {
    MiddleBet,
    MiddleBetLeg,
    betDetails,
    formatPct,
    formatPrice,
    formatStake,
    formatStart,
    formatUsd0,
    formatWidth,
    getMiddleLegPath,
    legSelection,
    providerColor,
    providerIconUrl,
    providerInitials,
    stakeAmount,
} from "./middleFormat";

/* ---------- Маленькие иконки метрик ---------- */

/** EV: ✕ и ✓ — «одно плечо или оба» */
const EvIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <path d="m3 4 6 6M9 4l-6 6" />
        <path d="m11 17 3 3 7-8" />
    </svg>
);

/** Оба плеча: две линии и ✓ */
const BothIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <path d="M3 6h10M3 11h10" />
        <path d="m11 17 3 3 7-8" />
    </svg>
);

/** Ширина окна: |←→| */
const WidthIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6v12M21 6v12M7 12h10M10 9l-3 3 3 3M14 9l3 3-3 3" />
    </svg>
);

/* ---------- Букмекер ---------- */

function BookIcon({ name, link }: { name: string; link?: string | null }) {
    const url = providerIconUrl(name, link);
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [url]);

    return url && !failed ? (
        <img className="mid-book__logo mid-book__logo--img" src={url} alt="" title={name} onError={() => setFailed(true)} />
    ) : (
        <span className="mid-book__logo" style={{ background: providerColor(name) }} title={name}>
            {providerInitials(name)}
        </span>
    );
}

/* ---------- Плечо ---------- */

function LegRow({ leg, bet, bank }: { leg: MiddleBetLeg; bet: MiddleBet; bank: number }) {
    const slip = leg.bet_slip || undefined;

    return (
        <div className="mid-leg">
            {/* Клик по исходу — переход на панель деталей по selection_config */}
            <Link to={getMiddleLegPath(leg, bet)} className="mid-leg__main">
                <span className="mid-leg__selection">{legSelection(leg)}</span>
                <span className="mid-leg__stake" title={`${formatPct(leg.stake_fraction)} of ${formatStake(bank)}`}>
                    {formatStake(stakeAmount(leg, bank))}
                </span>
                <span className="mid-leg__book" title={leg.bet_provider}>
                    <BookIcon name={leg.bet_provider} link={leg.bet_slip} />
                    <span className="mid-leg__book-name">{leg.bet_provider}</span>
                </span>
                <span className="mid-leg__odds">{formatPrice(leg.price)}</span>
            </Link>

            {slip ? (
                <a className="arb-bet-btn mid-leg__bet" href={slip} target="_blank" rel="noopener noreferrer">
                    BET <ArrowUpRightIcon size={13} />
                </a>
            ) : (
                <span className="mid-leg__bet mid-leg__bet--none" aria-hidden="true" />
            )}
        </div>
    );
}

/* ---------- Карточка ---------- */

interface Props {
    bet: MiddleBet;
    bank: number;
}

export default function MiddleCard({ bet, bank }: Props) {
    const details = betDetails(bet);
    const teams = bet.home_team || bet.away_team ? [bet.home_team, bet.away_team] : [bet.event_name];
    const hasEv = bet.ev != null;

    return (
        <div className="arb-card mid-card">
            <div className="mid-side">
                {/* EV + прибыль, если сыграло одно плечо */}
                <div className="mid-metric">
                    <span className={`mid-metric__icon${hasEv && bet.ev! >= 0 ? " mid-pos" : ""}`}>
                        <EvIcon />
                    </span>
                    <span
                        className={`mid-ev${hasEv && bet.ev! < 0 ? " mid-neg" : ""}`}
                        title={bet.p_middle != null ? `Middle probability: ${formatPct(bet.p_middle, 1)}` : "Expected value"}
                    >
                        {hasEv ? formatPct(bet.ev!) : "—"}
                    </span>
                </div>
                <span
                    className={`mid-box${bet.roi_one_wins < 0 ? " mid-box--neg" : ""}`}
                    title="Profit if only one leg wins"
                >
                    ~{formatUsd0(bet.roi_one_wins * bank)}
                </span>

                {/* Если попали в окно */}
                <div className="mid-metric mid-metric--both">
                    <span className="mid-metric__icon">
                        <BothIcon />
                    </span>
                    <span className="mid-both" title="Return if the middle hits">
                        {formatPct(bet.roi_both_win, 1)}
                    </span>
                </div>
                <span className="mid-box mid-box--plain" title="Profit if the middle hits">
                    {formatUsd0(bet.roi_both_win * bank)}
                </span>

                <div className="mid-width" title="Middle width">
                    <WidthIcon />
                    {formatWidth(bet.middle_width)}
                </div>

                {bet.is_arb && <span className="mid-arb" title="Profit on every outcome">ARB</span>}

                <div className="arb-league mid-league">
                    <LeagueIcon size={12} />
                    <span>{bet.tournament_name}</span>
                </div>
            </div>

            {/* Заглушка */}
            <button type="button" className="vb-add arb-add" title="Add" aria-label="Add">
                <PlusCircleIcon size={18} />
            </button>

            <div className="arb-main">
                <div className="arb-head">
                    <div className="arb-head__market">
                        <div className="arb-title">{bet.market_kind}</div>
                        {details && <div className="arb-sub">{details}</div>}
                    </div>
                    <div className="arb-when">
                        <div className="arb-when__time">{formatStart(bet.start_time)}</div>
                        <div className="arb-when__teams" title={bet.event_name}>
                            {teams.filter(Boolean).map((t, i) => (
                                <span key={i}>{t}</span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="arb-legs">
                    {bet.legs.map((leg, i) => (
                        <LegRow key={`${leg.selection_config}-${i}`} leg={leg} bet={bet} bank={bank} />
                    ))}
                </div>
            </div>
        </div>
    );
}

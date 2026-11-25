import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRightIcon, LeagueIcon, PlusCircleIcon } from "./Icons";
import BookIcon from "./BookIcon";
import {
    ArbitrageBet,
    ArbitrageBetLeg,
    arbDetails,
    formatPercent,
    formatStart,
    formatPrice,
    formatUsd,
    legDeepLink,
    legSelection,
    profitAmount,
    stakeAmount,
} from "./arbitrageFormat";

function ArbitrageLegRow({ leg, arb, bank }: { leg: ArbitrageBetLeg; arb: ArbitrageBet; bank: number }) {
    const link = legDeepLink(leg, arb);
    const betViewPath = leg.selection_config
        ? `/arbitrage/bet-view/${encodeURIComponent(leg.selection_config)}`
        : null;

    return (
        <div className="arb-leg">
            {/* Клик по selection + line — переход на odds table (как в Low Hold) */}
            {betViewPath ? (
                <Link to={betViewPath} className="arb-leg__selection arb-leg__selection--link">
                    {legSelection(leg)}
                </Link>
            ) : (
                <div className="arb-leg__selection">{legSelection(leg)}</div>
            )}

            <div className="arb-leg__stake">
                <div className="arb-leg__pct">{formatPercent(leg.stake_percent)}</div>
                <div className="arb-leg__amount">{formatUsd(stakeAmount(bank, leg))}</div>
            </div>

            <div className="arb-leg__book" title={leg.sports_book}>
                <BookIcon name={leg.sports_book} link={link} />
                <span className="arb-leg__book-name">{leg.sports_book}</span>
            </div>

            <div className="arb-leg__odds">{formatPrice(leg.price)}</div>

            {link ? (
                <a className="arb-bet-btn" href={link} target="_blank" rel="noopener noreferrer" title={link}>
                    BET <ArrowUpRightIcon size={13} />
                </a>
            ) : (
                <span className="arb-bet-btn arb-bet-btn--disabled" title="No link for this leg">
                    BET
                </span>
            )}
        </div>
    );
}

interface Props {
    arb: ArbitrageBet;
    bank: number;
}

export default function ArbitrageCard({ arb, bank }: Props) {
    const details = arbDetails(arb);
    const teams = arb.home_team || arb.away_team ? [arb.home_team, arb.away_team] : [arb.event_name];

    return (
        <div className="arb-card">
            <div className="arb-side">
                <div className="arb-profit">{formatPercent(arb.profit_percent)}</div>
                <div className="arb-profit-amount" title={`Profit on a ${formatUsd(bank)} bank`}>
                    ~{formatUsd(profitAmount(bank, arb))}
                </div>
                <div className="arb-league">
                    <LeagueIcon size={12} />
                    <span>{arb.league}</span>
                </div>
            </div>

            {/* Заглушка */}
            <button type="button" className="vb-add arb-add" title="Add" aria-label="Add">
                <PlusCircleIcon size={18} />
            </button>

            <div className="arb-main">
                <div className="arb-head">
                    <div className="arb-head__market">
                        <div className="arb-title">{arb.market_kind}</div>
                        {details && <div className="arb-sub">{details}</div>}
                    </div>
                    <div className="arb-when">
                        <div className="arb-when__time">
                            {arb.is_live && <span className="arb-live">LIVE</span>}
                            {formatStart(arb.start_time)}
                        </div>
                        <div className="arb-when__teams" title={arb.event_name}>
                            {teams.map((t, i) => (
                                <span key={i}>{t}</span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="arb-legs">
                    {arb.legs.map((leg, i) => (
                        <ArbitrageLegRow key={`${leg.sports_book}-${leg.selection}-${i}`} leg={leg} arb={arb} bank={bank} />
                    ))}
                </div>
            </div>
        </div>
    );
}

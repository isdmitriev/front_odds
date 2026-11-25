import React from "react";
import LowHoldBookIcon from "./LowHoldBookIcon";
import { Link } from "react-router-dom";
import { ArrowUpRightIcon, LeagueIcon, PlusCircleIcon } from "./Icons";
import {
    HOLD_GREEN_MAX,
    LowHoldBet,
    LowHoldBetLeg,
    betDetails,
    formatHold,
    formatLiq,
    formatPrice,
    formatStake,
    formatStart,
    getLegPath,
    legSelection,
    stakeAmount,
    timeAgo,
} from "./lowHoldFormat";

/** Иконка букмекера + бейдж «+N» с альтернативными букмекерами. */
function BookBadge({ leg }: { leg: LowHoldBetLeg }) {
    const alts = leg.alt_providers ?? [];
    const title = alts.length ? `${leg.bet_provider}\nAlso: ${alts.join(", ")}` : leg.bet_provider;

    return (
        <span className="lh-book" title={title}>
            <span className="lh-book__icon">
                <LowHoldBookIcon name={leg.bet_provider} link={leg.bet_slip} />
                {alts.length > 0 && <span className="lh-book__alts">+{alts.length}</span>}
            </span>
            <span className="lh-book__name">{leg.bet_provider}</span>
        </span>
    );
}

function LegRow({ leg, bet, active }: { leg: LowHoldBetLeg; bet: LowHoldBet; active: boolean }) {
    const slip = leg.bet_slip || undefined;
    const updated = leg.updated_at ? `Updated ${timeAgo(leg.updated_at)}` : undefined;

    return (
        <div className={`lh-leg${active ? " lh-leg--active" : ""}`}>
            {/* Клик по плечу — переход на страницу по selection_config */}
            <Link to={getLegPath(leg, bet)} className="lh-leg__main">
                <span className="lh-leg__selection">{legSelection(leg, bet)}</span>
                <span className="lh-leg__stake" title={`${leg.stake_percent.toFixed(2)}% of $100`}>
                    {formatStake(stakeAmount(leg))}
                </span>
                <BookBadge leg={leg} />
                <span className="lh-leg__price" title={updated}>
                    <span className="lh-leg__odds">{formatPrice(leg.price)}</span>
                    {leg.liq != null && <span className="lh-leg__liq">Liq {formatLiq(leg.liq)}</span>}
                </span>
            </Link>

            {slip ? (
                <a className="arb-bet-btn lh-leg__bet" href={slip} target="_blank" rel="noopener noreferrer">
                    BET <ArrowUpRightIcon size={13} />
                </a>
            ) : (
                <span className="lh-leg__bet lh-leg__bet--none" aria-hidden="true" />
            )}
        </div>
    );
}

interface Props {
    bet: LowHoldBet;
    /** selection_config плеча, которое подсветить (на странице деталей). */
    activeSelectionConfig?: string;
}

export default function LowHoldCard({ bet, activeSelectionConfig }: Props) {
    const details = betDetails(bet);
    const green = bet.hold_percent < HOLD_GREEN_MAX;
    const teams = bet.home_team_name || bet.away_team_name ? [bet.home_team_name, bet.away_team_name] : [bet.event_name];

    return (
        <div className="arb-card lh-card">
            <div className="arb-side">
                <div className={`lh-hold${green ? "" : " lh-hold--high"}`} title="Hold">
                    {formatHold(bet.hold_percent)}
                </div>
                <div className="arb-league">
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
                        <LegRow
                            key={`${leg.selection_config}-${i}`}
                            leg={leg}
                            bet={bet}
                            active={Boolean(activeSelectionConfig) && leg.selection_config === activeSelectionConfig}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

import React from "react";
import { useNavigate } from "react-router-dom";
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
    legSelection,
    profitAmount,
    stakeAmount,
} from "./arbitrageFormat";

function ArbitrageLegRow({ leg, bank }: { leg: ArbitrageBetLeg; bank: number }) {
    const link = leg.deep_link || undefined;
    const navigate = useNavigate();

    const openBetView = () => {
        if (!leg.selection_config) return;
        navigate(`/arbitrage/bet-view/${encodeURIComponent(leg.selection_config)}`);
    };

    // Клики по ссылкам (BET / иконка букмекера) не должны вызывать переход на bet-view
    const stop = (e: React.MouseEvent) => e.stopPropagation();

    return (
        <div
            className="arb-leg"
            role="link"
            tabIndex={0}
            style={{ cursor: leg.selection_config ? "pointer" : undefined }}
            onClick={openBetView}
            onKeyDown={(e) => {
                if (e.key === "Enter") openBetView();
            }}
        >
            <div className="arb-leg__selection">{legSelection(leg)}</div>

            <div className="arb-leg__stake">
                <div className="arb-leg__pct">{formatPercent(leg.stake_percent)}</div>
                <div className="arb-leg__amount">{formatUsd(stakeAmount(bank, leg))}</div>
            </div>

            <div className="arb-leg__book" title={leg.sports_book} onClick={stop}>
                <BookIcon name={leg.sports_book} link={leg.deep_link} />
                <span className="arb-leg__book-name">{leg.sports_book}</span>
            </div>

            <div className="arb-leg__odds">{formatPrice(leg.price)}</div>

            {link ? (
                <a className="arb-bet-btn" href={link} target="_blank" rel="noopener noreferrer" onClick={stop}>
                    BET <ArrowUpRightIcon size={13} />
                </a>
            ) : (
                <span className="arb-bet-btn arb-bet-btn--disabled">BET</span>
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
                        <ArbitrageLegRow key={`${leg.sports_book}-${leg.selection}-${i}`} leg={leg} bank={bank} />
                    ))}
                </div>
            </div>
        </div>
    );
}

import React from "react";
import { useNavigate } from "react-router-dom";
import LowHoldLinesMenu from "./LowHoldLinesMenu";
import LowHoldCard from "./LowHoldCard";
import LowHoldLiquidity from "./LowHoldLiquidity";
import LowHoldOutcomes from "./LowHoldOutcomes";
import LowHoldOddsTable from "./LowHoldOddsTable";
import Section from "./Section";
import type { OddsGroup } from "./lowHoldOdds";
import type { LowHoldBet } from "./lowHoldFormat";
import "../ValueBets.css";
import "../Arbitrage.css";
import "./ArbitrageLines.css";
import "./LowHold.css";

interface Props {
    hold?: LowHoldBet | null;
    /** Ваш MarketGroup[] */
    odds_lines?: OddsGroup[] | null;
    /** selection_config из URL — плечо, по которому перешли. */
    selection_config: string;
    loading?: boolean;
    error?: string | null;
}

/** Страница деталей low hold. Только отображение — данные приходят через props. */
export default function LowHoldBetLines({ hold, odds_lines, selection_config, loading = false, error }: Props) {
    const navigate = useNavigate();
    const groups = odds_lines ?? [];
    const leg = hold?.legs.find((l) => l.selection_config === selection_config) ?? hold?.legs[0];

    return (
        <div className="vb-page arb-page arl-page lh-page">
            <LowHoldLinesMenu hold={hold} selection_config={selection_config} onBack={() => navigate(-1)} />

            {loading ? (
                <div className="arl-stack" aria-busy="true">
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 170 }} />
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 300 }} />
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 220 }} />
                </div>
            ) : !hold ? (
                <div className="vb-empty">{error ?? "Low hold not found"}</div>
            ) : (
                <div className="arl-stack">
                    {error && (
                        <div className="vb-alert" role="alert">
                            <span>{error}</span>
                        </div>
                    )}
                    <LowHoldCard bet={hold} activeSelectionConfig={leg?.selection_config} />
                    {leg && <LowHoldLiquidity leg={leg} bet={hold} groups={groups} />}
                    <LowHoldOutcomes bet={hold} />
                    {groups.length > 0 ? (
                        groups.map((g, i) => (
                            <LowHoldOddsTable key={`${g.market_config}-${g.line}-${i}`} group={g} legs={hold.legs} />
                        ))
                    ) : (
                        <Section title="Odds">
                            <div className="arl-placeholder">No odds data</div>
                        </Section>
                    )}
                </div>
            )}
        </div>
    );
}

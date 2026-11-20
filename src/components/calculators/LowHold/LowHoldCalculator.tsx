import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useNavigate, useParams } from "react-router-dom";
import { lowHoldStore } from "../../../common/store/LowHoldStore";
import { ChevronLeftIcon } from "./Icons";
import FullHoldCalculator from "./FullHoldCalculator";
import SimpleHoldCalculator from "./SimpleHoldCalculator";
import "./ValueBets.css";
import "./LowHoldCalculator.css";

/**
 * /low-hold-calculator           → простой калькулятор (Hold %)
 * /low-hold-calculator/:hold_id  → полный калькулятор для конкретного low hold
 */
const LowHoldCalculator = observer(() => {
    const { hold_id } = useParams<{ hold_id?: string }>();
    const navigate = useNavigate();
    const store = lowHoldStore;

    // Прямой переход по ссылке / F5: списки ещё не загружены — грузим
    useEffect(() => {
        if (!hold_id) return;
        if (!store.prematchLoaded) void store.fetchPrematchLowHolds();
        if (!store.liveLoaded) void store.fetchLowHoldsLive();
    }, [hold_id, store]);

    const bet = store.getLowHoldById(hold_id);
    const loading = Boolean(hold_id) && !bet && !(store.prematchLoaded && store.liveLoaded);

    return (
        <div className="vb-page lhc-page">
            <div className="lhc-topbar">
                <button type="button" className="lhc-back" onClick={() => navigate(-1)}>
                    <ChevronLeftIcon size={16} />
                    Back
                </button>
            </div>

            {!hold_id ? (
                <SimpleHoldCalculator />
            ) : loading ? (
                <div className="lhc-card vb-row--skeleton" style={{ minHeight: 380 }} aria-busy="true" />
            ) : !bet ? (
                <div className="vb-empty">Low hold not found</div>
            ) : (
                // key — при смене low hold поля сбрасываются
                <FullHoldCalculator key={bet.id} bet={bet} />
            )}
        </div>
    );
});

export default LowHoldCalculator;

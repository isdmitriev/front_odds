import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useNavigate, useParams } from "react-router-dom";
import {middleStore} from "../../../common/store/MiddleBetStore";
import { ChevronLeftIcon } from "../../common/Icons";
import MiddleCalculatorForm from "./MiddleCalculatorForm";
import "../../common/ValueBets.css";
import "./Middle.css";
import "./MiddleCalculator.css";

/**
 * middle-calculator         → пустой калькулятор (линии и коэффициенты вручную)
 * middle-calculator/:id     → калькулятор для конкретного миддла из стора
 */
const MiddleBetCalculator = observer(() => {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();
    const store = middleStore;

    // Прямой переход по ссылке / F5: списки ещё не загружены — грузим
    useEffect(() => {
        if (!id) return;
        if (!store.prematchLoaded) void store.fetchPrematchMiddles();
        if (!store.liveLoaded) void store.fetchLiveMiddles();
    }, [id, store]);

    const bet = store.getMiddleById(id); // MiddleBet | null
    const loading = Boolean(id) && !bet && !(store.prematchLoaded && store.liveLoaded);

    return (
        <div className="vb-page mcc-page">
            <div className="mcc-topbar">
                <button type="button" className="mcc-back" onClick={() => navigate(-1)}>
                    <ChevronLeftIcon size={16} />
                    Back
                </button>
            </div>

            {!id ? (
                <MiddleCalculatorForm key="manual" />
            ) : loading ? (
                <div className="mcc-card vb-row--skeleton" style={{ minHeight: 460 }} aria-busy="true" />
            ) : !bet ? (
                <div className="vb-empty">Middle not found</div>
            ) : (
                // key — при смене миддла поля сбрасываются
                <MiddleCalculatorForm
                    key={bet.id}
                    bet={bet}
                    // onAddToTracker={(result) => { /* сохранить в трекер */ }}
                />
            )}
        </div>
    );
});

export default MiddleBetCalculator;

import {useForm} from 'react-hook-form';
import './EVCalculator.css';
import {Link, useParams} from "react-router-dom";

interface EVFormValues {
    stake: number;
    odds: number;
    probability: number;
}

const toPercent = (value: number, digits = 2): string =>
    `${value.toFixed(digits)}%`;

export default function EVCalculator() {
    const {price,fixture_id,outcome_id,bookmaker} = useParams<{ price?: string,fixture_id:string,outcome_id:string,bookmaker:string}>();
    const parsed = Number(price);
    const initialOdds = Number.isFinite(parsed) && parsed > 1 ? parsed : 2;
    const {register, watch, formState: {errors}} = useForm<EVFormValues>({
        defaultValues: {stake: 100, odds:initialOdds, probability: 0.5},
    });


    const stake = watch('stake');
    const odds = watch('odds');
    const probability = watch('probability');

    const profitIfWin = stake * (odds - 1);
    const ev = probability * profitIfWin - (1 - probability) * stake;
    const evPercent = (probability * odds - 1) * 100;

    const noEdge = ev <= 0;
    const betHref =
        fixture_id && outcome_id && bookmaker && price
            ? `/betform/${encodeURIComponent(fixture_id)}/${encodeURIComponent(outcome_id)}/${encodeURIComponent(bookmaker)}/${encodeURIComponent(price)}`
            : null;

    return (
        <div className="ev">
            <form className="ev__form" noValidate>
                <div className="ev__field">
                    <label className="ev__label" htmlFor="ev-stake">
                        Stake
                    </label>
                    <input
                        id="ev-stake"
                        className={`ev__input${errors.stake ? ' ev__input--error' : ''}`}
                        type="number"
                        step="0.01"
                        {...register('stake', {valueAsNumber: true, min: 0.01, required: true})}
                    />
                    {errors.stake && <span className="ev__error">Stake must be greater than 0</span>}
                </div>

                <div className="ev__field">
                    <label className="ev__label" htmlFor="ev-odds">
                        Decimal odds
                    </label>
                    <input
                        id="ev-odds"
                        className={`ev__input${errors.odds ? ' ev__input--error' : ''}`}
                        type="number"
                        step="0.01"
                        {...register('odds', {valueAsNumber: true, min: 1.01, required: true})}
                    />
                    {errors.odds && <span className="ev__error">Odds must be greater than 1</span>}
                </div>

                <div className="ev__field">
                    <label className="ev__label" htmlFor="ev-prob">
                        Win probability
                    </label>
                    <input
                        id="ev-prob"
                        className={`ev__input${errors.probability ? ' ev__input--error' : ''}`}
                        type="number"
                        step="0.01"
                        {...register('probability', {
                            valueAsNumber: true,
                            min: 0.01,
                            max: 0.99,
                            required: true,
                        })}
                    />
                    {errors.probability && (
                        <span className="ev__error">Probability must be between 0.01 and 0.99</span>
                    )}
                </div>

                <button className="ev__submit" type="button">
                    Calculate
                </button>

                {betHref && (
                    <Link className="ev__submit" to={betHref}>
                        Bet
                    </Link>
                )}
            </form>

            <div className={`ev__result${noEdge ? ' ev__result--flat' : ''}`}>
                <div className="ev__stake">
                    <span className="ev__stake-label">Expected value</span>
                    <span className="ev__stake-value">${ev.toFixed(2)}</span>
                </div>

                <dl className="ev__details">
                    <div className="ev__detail">
                        <dt>EV%</dt>
                        <dd>
                            {evPercent > 0 ? '+' : ''}
                            {toPercent(evPercent)}
                        </dd>
                    </div>
                    <div className="ev__detail">
                        <dt>Profit if win</dt>
                        <dd>${profitIfWin.toFixed(2)}</dd>
                    </div>
                </dl>

                {noEdge && (
                    <p className="ev__note">
                        No edge at this price — expected value is zero or negative.
                    </p>
                )}
            </div>
        </div>
    );
}

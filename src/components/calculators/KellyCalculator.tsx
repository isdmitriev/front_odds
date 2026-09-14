import React, {useState} from 'react';
import {useForm, SubmitHandler} from 'react-hook-form';
import './KellyCalculator.css';
import {Link, useParams} from 'react-router-dom';

interface KellyFormValues {
    odds: number;
    probability: number;
    kellyFraction: number;
}

interface KellyResult {
    /** Полная доля Келли, может быть отрицательной. */
    fullKelly: number;
    /** Доля банка к постановке после множителя, не меньше нуля. */
    stake: number;
    /** Ожидаемая ценность на единицу ставки. */
    edge: number;
    fraction: number;
}

const toPercent = (value: number, digits = 2): string =>
    `${(value * 100).toFixed(digits)}%`;

export default function KellyCalculator() {
    const [result, setResult] = useState<KellyResult | null>(null);
    const {price,trueProb,fixture_id,outcome_id,bookmaker} = useParams<{ price: string,trueProb:string,fixture_id:string,outcome_id:string,bookmaker:string}>();
    const parsed = Number(price);
    const trueProbParsed=Number(trueProb);
    const initialOdds = Number.isFinite(parsed) && parsed > 1 ? parsed : 2;
    const initialProb =
        Number.isFinite(trueProbParsed) && trueProbParsed > 0 && trueProbParsed < 1
            ? trueProbParsed
            : 0.5;

    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm<KellyFormValues>({
        defaultValues: {
            odds: initialOdds,
            probability:initialProb,
            kellyFraction: 1,
        },
    });

    const onSubmit: SubmitHandler<KellyFormValues> = (data) => {
        const b = data.odds - 1;
        const fullKelly = (data.probability * data.odds - 1) / b;
        const stake = Math.max(0, fullKelly) * data.kellyFraction;

        setResult({
            fullKelly,
            stake,
            edge: data.probability * data.odds - 1,
            fraction: data.kellyFraction,
        });
    };

    const noEdge = result !== null && result.stake === 0;
    const betHref =
        fixture_id && outcome_id && bookmaker && price
            ? `/betform/${encodeURIComponent(fixture_id)}/${encodeURIComponent(outcome_id)}/${encodeURIComponent(bookmaker)}/${encodeURIComponent(price)}`
            : null;

    return (


        <div className="kelly">
            <form className="kelly__form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="kelly__field">
                    <label className="kelly__label" htmlFor="kelly-odds">
                        Decimal odds
                    </label>
                    <input
                        id="kelly-odds"
                        className={`kelly__input${errors.odds ? ' kelly__input--error' : ''}`}
                        type="number"
                        step="0.01"
                        {...register('odds', {
                            required: 'Required',
                            min: {value: 1.01, message: 'Price must be above 1'},
                            valueAsNumber: true,
                        })}
                    />
                    {errors.odds && <span className="kelly__error">{errors.odds.message}</span>}
                </div>

                <div className="kelly__field">
                    <label className="kelly__label" htmlFor="kelly-prob">
                        True probability
                    </label>
                    <input
                        id="kelly-prob"
                        className={`kelly__input${errors.probability ? ' kelly__input--error' : ''}`}
                        type="number"
                        step="0.01"
                        {...register('probability', {
                            required: 'Required',
                            min: {value: 0.01, message: 'Min. 0.01'},
                            max: {value: 0.99, message: 'Max. 0.99'},
                            valueAsNumber: true,
                        })}
                    />
                    {errors.probability && (
                        <span className="kelly__error">{errors.probability.message}</span>
                    )}
                </div>

                <div className="kelly__field">
                    <label className="kelly__label" htmlFor="kelly-fraction">
                        Staking plan
                    </label>
                    <select
                        id="kelly-fraction"
                        className="kelly__select"
                        {...register('kellyFraction', {valueAsNumber: true})}
                    >
                        <option value={1}>Full Kelly</option>
                        <option value={0.5}>Half Kelly</option>
                        <option value={0.25}>Quarter Kelly</option>
                    </select>
                </div>

                <button className="kelly__submit" type="submit">
                    Calculate
                </button>

                {betHref && (
                    <Link className="kelly__submit" to={betHref}>
                        Bet
                    </Link>
                )}
            </form>

            {result && (
                <div className={`kelly__result${noEdge ? ' kelly__result--flat' : ''}`}>
                    <div className="kelly__stake">
                        <span className="kelly__stake-label">Stake</span>
                        <span className="kelly__stake-value">{toPercent(result.stake)}</span>
                        <span className="kelly__stake-note">of bankroll</span>
                    </div>

                    <dl className="kelly__details">
                        <div className="kelly__detail">
                            <dt>Edge</dt>
                            <dd>
                                {result.edge > 0 ? '+' : ''}
                                {toPercent(result.edge)}
                            </dd>
                        </div>
                        <div className="kelly__detail">
                            <dt>Full Kelly</dt>
                            <dd>{toPercent(result.fullKelly)}</dd>
                        </div>
                        <div className="kelly__detail">
                            <dt>Multiplier</dt>
                            <dd>{result.fraction}×</dd>
                        </div>
                    </dl>

                    {noEdge && (
                        <p className="kelly__note">
                            No edge at this price — Kelly suggests skipping the bet.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

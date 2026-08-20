import {useForm} from 'react-hook-form';
import './NoVigCalculator.css';

interface NoVigFormValues {
    oddsA: number;
    oddsB: number;
}

export default function NoVigCalculator() {
    const {register, watch, formState: {errors}} = useForm<NoVigFormValues>({
        defaultValues: {oddsA: 1.91, oddsB: 1.91},
    });

    const oddsA = watch('oddsA');
    const oddsB = watch('oddsB');

    const impliedA = 1 / oddsA;
    const impliedB = 1 / oddsB;
    const total = impliedA + impliedB;

    const fairProbA = impliedA / total;
    const fairProbB = impliedB / total;
    const fairOddsA = 1 / fairProbA;
    const fairOddsB = 1 / fairProbB;
    const vig = (total - 1) * 100;

    return (
        <div className="nv">
            <form className="nv__form" noValidate>
                <div className="nv__field">
                    <label className="nv__label" htmlFor="nv-odds-a">
                        Odds A (decimal)
                    </label>
                    <input
                        id="nv-odds-a"
                        className={`nv__input${errors.oddsA ? ' nv__input--error' : ''}`}
                        type="number"
                        step="0.01"
                        {...register('oddsA', {valueAsNumber: true, min: 1.01, required: true})}
                    />
                    {errors.oddsA && <span className="nv__error">Odds must be greater than 1</span>}
                </div>

                <div className="nv__field">
                    <label className="nv__label" htmlFor="nv-odds-b">
                        Odds B (decimal)
                    </label>
                    <input
                        id="nv-odds-b"
                        className={`nv__input${errors.oddsB ? ' nv__input--error' : ''}`}
                        type="number"
                        step="0.01"
                        {...register('oddsB', {valueAsNumber: true, min: 1.01, required: true})}
                    />
                    {errors.oddsB && <span className="nv__error">Odds must be greater than 1</span>}
                </div>
            </form>

            <div className="nv__result">
                <div className="nv__outcomes">
                    <div className="nv__outcome">
                        <span className="nv__outcome-title">Outcome A</span>
                        <dl className="nv__detail">
                            <dt>Fair odds</dt>
                            <dd>{fairOddsA.toFixed(2)}</dd>
                        </dl>
                        <dl className="nv__detail">
                            <dt>Fair probability</dt>
                            <dd>{(fairProbA * 100).toFixed(2)}%</dd>
                        </dl>
                    </div>

                    <div className="nv__outcome">
                        <span className="nv__outcome-title">Outcome B</span>
                        <dl className="nv__detail">
                            <dt>Fair odds</dt>
                            <dd>{fairOddsB.toFixed(2)}</dd>
                        </dl>
                        <dl className="nv__detail">
                            <dt>Fair probability</dt>
                            <dd>{(fairProbB * 100).toFixed(2)}%</dd>
                        </dl>
                    </div>
                </div>

                <div className="nv__vig">
                    <span className="nv__vig-label">Vig</span>
                    <span className="nv__vig-value">{vig.toFixed(2)}%</span>
                </div>
            </div>
        </div>
    );
}

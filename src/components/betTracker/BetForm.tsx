import {useState} from "react";
import BetData from "../../common/BetData";
import {useParams} from "react-router-dom";
import {useForm, SubmitHandler} from "react-hook-form";
import HttpClient from "../../common/HttpClient";
import './BetForm.css';
import {useNavigate} from "react-router-dom";

interface BetSum {
    bet_sum: number;
}

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

export function BetForm() {
    const {fixture_id, outcome_id, bookmaker, price, ev} = useParams();
    const [status, setStatus] = useState<SubmitStatus>('idle');
    const navigate = useNavigate();

    const token = localStorage.getItem('access_token');


    if (!token || token === 'null' || token === 'undefined') {
        navigate('/login', {replace: true});
    }

    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm<BetSum>({
        defaultValues: {
            bet_sum: 100,
        },
    });

    const priceValue = Number(price);
    const hasParams = Boolean(fixture_id && outcome_id && bookmaker && price);

    const onSubmit: SubmitHandler<BetSum> = async (data) => {
        if (!fixture_id || !outcome_id || !bookmaker || !price) {
            console.error('Отсутствуют обязательные параметры маршрута');
            return;
        }
        const evValue = ev !== undefined ? Number(ev) : undefined;
        const hasValidEv = evValue !== undefined && Number.isFinite(evValue);
        const bet: BetData = {
            user_id: "550e8400-e29b-41d4-a716-446655440000", // откуда-то нужно взять
            fixture_id: fixture_id,
            bet_provider: bookmaker,
            outcome_id: outcome_id,
            price: Number(price),
            bet_sum: data.bet_sum,
            is_value_bet: hasValidEv, // откуда-то нужно взять
            ev: hasValidEv ? evValue : 0, // откуда-то нужно взять
        };

        setStatus('submitting');
        try {
            const result = await new HttpClient().postBet(bet, token ?? "");
            if (result === 401) {
                alert('user unauthorized');
                navigate('/login');
            }
            setStatus('success');
        } catch (error) {
            setStatus('error');
        }
    };

    if (!hasParams) {
        return (
            <div className="bf">
                <p className="bf__empty">Missing bet parameters in the route.</p>
            </div>
        );
    }

    return (
        <div className="bf">
            <header className="bf__head">
                <span className="bf__bookmaker">{bookmaker}</span>
                <span className="bf__price">{Number.isFinite(priceValue) ? priceValue.toFixed(2) : price}</span>
            </header>

            <form className="bf__form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="bf__field">
                    <label className="bf__label" htmlFor="bf-bet-sum">
                        Stake
                    </label>
                    <input
                        id="bf-bet-sum"
                        className={`bf__input${errors.bet_sum ? ' bf__input--error' : ''}`}
                        type="number"
                        step="0.01"
                        {...register('bet_sum', {
                            required: 'Required',
                            valueAsNumber: true,
                            min: {value: 0.01, message: 'Stake must be above 0'},
                        })}
                    />
                    {errors.bet_sum && <span className="bf__error">{errors.bet_sum.message}</span>}
                </div>

                <button className="bf__submit" type="submit" disabled={status === 'submitting'}>
                    {status === 'submitting' ? 'Saving…' : 'Save to tracker'}
                </button>
            </form>

            {status === 'success' && (
                <p className="bf__status bf__status--success">Bet saved to tracker.</p>
            )}
            {status === 'error' && (
                <p className="bf__status bf__status--error">Couldn't save the bet. Try again.</p>
            )}
        </div>
    );
}

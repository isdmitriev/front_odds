import {useState, useEffect} from "react";
import {useForm, SubmitHandler} from "react-hook-form";
import {TournamentsList, Tournament} from "../../tournaments/TournamentList";
import BetEventOdds from "../../evenOddsView/eventOdds";
import {EventODD} from "../eventOdd";
import OddsList from "../eventOdd";
import "./BetBuilderForm.css";
import EventOddsList from "./EventOddsList";

interface BetConfig {
    market_kind: string;
    min_prob: number;
    min_price: number;
    tournament_id: number;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
const markets: string[] = ["1X2", "win-coin", "winner", "tied-match", "total", "first-wicket-method", "Most Match Sixes"];

export default function BetBuilderView() {
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [odds, setOdds] = useState<EventODD[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm<BetConfig>({
        defaultValues: {
            market_kind: markets[0],
            min_prob: 0,
            min_price: 0,
            tournament_id: undefined,
        },
    });

    useEffect(() => {
        let cancelled = false;

        async function getTournaments() {
            try {
                const response = await fetch(`${API_BASE_URL}/tournaments/get-all`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });

                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                const data: TournamentsList = await response.json();
                console.log("tournaments response:", data);

                if (!cancelled) {
                    setTournaments(data.tournaments ?? []);
                }
            } catch (error) {
                console.error(error);
            }
        }

        getTournaments();

        return () => {
            cancelled = true;
        };
    }, []);

    const onSubmit: SubmitHandler<BetConfig> = async (data) => {
        console.log(data);
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch(`${API_BASE_URL}/odds/get-config-bets`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true',
                },
                body: JSON.stringify(data),
            });
            const responseData: OddsList = await response.json();
            setOdds(responseData.all_odds);

        } catch (error) {

        } finally {

        }
    };

    return (
        <div className="bb">
            <div id="form">
                <form className="bb-form" onSubmit={handleSubmit(onSubmit)}>
                    <h3 className="bb-form__title">Bet Selection Parameters</h3>

                    <div className="bb-form__grid">
                        <div className="bb-field">
                            <label className="bb-field__label" htmlFor="market_kind">
                                Market
                            </label>
                            <select
                                id="market_kind"
                                className={`bb-select${errors.market_kind ? " bb-select--error" : ""}`}
                                {...register("market_kind", {required: "Select a market"})}
                            >
                                {markets.map((market) => (
                                    <option key={market} value={market}>
                                        {market}
                                    </option>
                                ))}
                            </select>
                            {errors.market_kind && (
                                <span className="bb-field__error">{errors.market_kind.message}</span>
                            )}
                        </div>

                        <div className="bb-field">
                            <label className="bb-field__label" htmlFor="tournament_id">
                                Tournament
                            </label>
                            <select
                                id="tournament_id"
                                className={`bb-select${errors.tournament_id ? " bb-select--error" : ""}`}
                                {...register("tournament_id", {
                                    required: "Select a tournament",
                                    valueAsNumber: true,
                                })}
                            >
                                <option value="">-- select --</option>
                                {tournaments.map((t) => (
                                    <option key={t.tournament_id} value={t.tournament_id}>
                                        {t.tournament_name}
                                    </option>
                                ))}
                            </select>
                            {errors.tournament_id && (
                                <span className="bb-field__error">{errors.tournament_id.message}</span>
                            )}
                        </div>

                        <div className="bb-field">
                            <label className="bb-field__label" htmlFor="min_prob">
                                Min. Probability
                            </label>
                            <input
                                id="min_prob"
                                type="number"
                                step="0.01"
                                min={0}
                                max={1}
                                className={`bb-input${errors.min_prob ? " bb-input--error" : ""}`}
                                {...register("min_prob", {
                                    required: "Enter the minimum probability",
                                    valueAsNumber: true,
                                    min: {value: 0, message: "Cannot be less than 0"},
                                    max: {value: 1, message: "Cannot be greater than 1"},
                                })}
                            />
                            {errors.min_prob && (
                                <span className="bb-field__error">{errors.min_prob.message}</span>
                            )}
                        </div>

                        <div className="bb-field">
                            <label className="bb-field__label" htmlFor="min_price">
                                Min. Price
                            </label>
                            <input
                                id="min_price"
                                type="number"
                                step="0.01"
                                min={0}
                                className={`bb-input${errors.min_price ? " bb-input--error" : ""}`}
                                {...register("min_price", {
                                    required: "Enter the minimum price",
                                    valueAsNumber: true,
                                    min: {value: 0, message: "Cannot be negative"},
                                })}
                            />
                            {errors.min_price && (
                                <span className="bb-field__error">{errors.min_price.message}</span>
                            )}
                        </div>
                    </div>

                    <div className="bb-form__actions">
                        <button type="submit" className="bb-submit">
                            Save
                        </button>
                    </div>
                </form>
            </div>
            <div>
                <EventOddsList odds={odds}/>
            </div>
        </div>
    );
}





import {makeAutoObservable, runInAction} from "mobx";
import {ArbitrageBet, ArbitrageBetLinesResponse} from "../ArbitrageResponse";
import ArbitrageBetResponse from "../ArbitrageResponse";
import MarketGroup from "../MarketGroup";

let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

class ArbitragesStore {
    prematcArbitrages: ArbitrageBet[] = [];
    liveArbitrages: ArbitrageBet[] = [];

    selectedArbitrageBet: ArbitrageBet | null = null;
    selectedArbitrageBetLines: MarketGroup[] = [];


    /** Идёт запрос */
    prematchLoading = false;
    liveLoading = false;

    /** Был хотя бы один завершённый запрос (для скелетона при первой загрузке) */
    prematchLoaded = false;
    liveLoaded = false;

    /** Текст последней ошибки или null */
    prematchError: string | null = null;
    liveError: string | null = null;

    constructor() {
        makeAutoObservable(this, {}, {autoBind: true})
    }
    getArbitragebetById(id?: string): ArbitrageBet | null {
        if (!id) return null;
        return (
            this.prematcArbitrages.find((a) => a.id === id) ??
            this.liveArbitrages.find((a) => a.id === id) ??
            null
        );
    }



    public getArbitrageBySelectionConfigLive(selectionConfig: string): ArbitrageBet | null {
        // Ищем арбитраж, у которого хотя бы у одного лега совпадает selection_config
        return this.liveArbitrages.find(arbitrage =>
            arbitrage.legs.some(leg => leg.selection_config === selectionConfig)
        ) || null;
    }

    public getArbitrageBySelectionConfigPrematch(selectionConfig: string): ArbitrageBet | null {
        // Ищем арбитраж, у которого хотя бы у одного лега совпадает selection_config
        return this.prematcArbitrages.find(arbitrage =>
            arbitrage.legs.some(leg => leg.selection_config === selectionConfig)
        ) || null;
    }

    public async getArbitrageBetLines(selection_config: string): Promise<void> {

        const arbitrageBetPrematch = this.getArbitrageBySelectionConfigPrematch(selection_config);
        const arbitrageBetLive = this.getArbitrageBySelectionConfigLive(selection_config);


        let tableName: string | null = null;
        let arbitrage: ArbitrageBet | null = null;

        if (arbitrageBetPrematch != null) {
            tableName = 'event_odds';
            arbitrage = arbitrageBetPrematch;
        } else if (arbitrageBetLive != null) {
            tableName = 'event_odds_live';
            arbitrage = arbitrageBetLive;
        }

        // Если арбитраж не найден нигде — сразу выходим
        if (!tableName || !arbitrage) {
            return;
        }

        try {
            const url = new URL(`${API_BASE_URL}/odds/arbitrages/bet-lines`);
            url.searchParams.append('table_name', tableName);
            url.searchParams.append('selection_config', selection_config);

            const response = await fetch(url.toString(), {
                headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
            });

            if (!response.ok) {
                console.error(`HTTP error! status: ${response.status}`);
                return; // Обязательно возвращаем null при неудачном ответе
            }

            const data = await response.json();
            runInAction(() => {
                this.selectedArbitrageBet = arbitrage;
                this.selectedArbitrageBetLines = data.odds_lines;
            })


        } catch (error) {
            console.error('Failed to fetch arbitrage lines:', error);
            return;// Возвращаем null при сетевых ошибках или сбоях парсинга
        }
    }


    private async fetchArbitrages(path: string): Promise<ArbitrageBet[]> {
        const response = await fetch(`${API_BASE_URL}${path}`, {
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
            },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: ArbitrageBetResponse = await response.json();
        return data.arbitrages ?? [];
    }

    async getPreamatchArbitrages(): Promise<void> {
        if (this.prematchLoading) return;
        this.prematchLoading = true;
        try {
            const list = await this.fetchArbitrages("/odds/arbitrages/get-prematch");
            runInAction(() => {
                this.prematcArbitrages = list;
                this.prematchError = null;
            });
        } catch (err) {
            runInAction(() => {
                this.prematchError = "Failed to load pre-match arbitrages.";
            });
        } finally {
            runInAction(() => {
                this.prematchLoading = false;
                this.prematchLoaded = true;
            });
        }
    }

    async getLiveArbitrages(): Promise<void> {
        if (this.liveLoading) return;
        this.liveLoading = true;
        try {
            const list = await this.fetchArbitrages("/odds/arbitrages/get-live");
            runInAction(() => {
                this.liveArbitrages = list;
                this.liveError = null;
            });
        } catch (err) {
            runInAction(() => {
                this.liveError = "Failed to load live arbitrages.";
            });
        } finally {
            runInAction(() => {
                this.liveLoading = false;
                this.liveLoaded = true;
            });
        }
    }
}

export const arbitragesStore = new ArbitragesStore();

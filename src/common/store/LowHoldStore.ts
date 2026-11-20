import {makeAutoObservable, runInAction} from "mobx";
import LowHoldResponse, {LowHoldBet} from "../LowHoldResponse";
import MarketGroup from "../MarketGroup"; // поправьте путь к вашему MarketGroup

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

class LowHoldStore {
    prematchLowHolds: LowHoldBet[] = [];
    liveLowHolds: LowHoldBet[] = [];

    selected_hold_bet_lines: MarketGroup[] | null = null;
    selected_hold: LowHoldBet | null = null;

    /** Идёт запрос */
    prematchLoading = false;
    liveLoading = false;
    linesLoading = false;

    /** Был хотя бы один завершённый запрос (для скелетона при первой загрузке) */
    prematchLoaded = false;
    liveLoaded = false;
    /** selection_config, для которого загружены selected_hold / selected_hold_bet_lines */
    linesLoadedFor: string | null = null;

    /** Текст последней ошибки или null */
    prematchError: string | null = null;
    liveError: string | null = null;
    linesError: string | null = null;

    /** Номер последнего запроса линий — чтобы устаревший ответ не перезаписал новый */
    private linesRequest = 0;

    constructor() {
        makeAutoObservable(this, {}, {autoBind: true})
    }

    /** Low hold по id из обоих списков; null — не найден (или списки ещё не загружены). */
    getLowHoldById(id?: string): LowHoldBet | null {
        if (!id) return null;
        return (
            this.prematchLowHolds.find((b) => b.id === id) ??
            this.liveLowHolds.find((b) => b.id === id) ??
            null
        );
    }

    private async fetchLowHolds(path: string): Promise<LowHoldBet[]> {
        const response = await fetch(`${API_BASE_URL}${path}`, {
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
            },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: LowHoldResponse = await response.json();
        return data.low_holds ?? [];
    }

    async fetchPrematchLowHolds(): Promise<void> {
        if (this.prematchLoading) return;
        this.prematchLoading = true;
        try {
            const list = await this.fetchLowHolds("/odds/low-holds");
            runInAction(() => {
                this.prematchLowHolds = list;
                this.prematchError = null;
            });
        } catch (error) {
            runInAction(() => {
                this.prematchError = "Failed to load pre-match low holds.";
            });
        } finally {
            runInAction(() => {
                this.prematchLoading = false;
                this.prematchLoaded = true;
            });
        }
    }

    async fetchLowHoldsLive(): Promise<void> {
        if (this.liveLoading) return;
        this.liveLoading = true;
        try {
            const list = await this.fetchLowHolds("/odds/low-holds/live");
            runInAction(() => {
                this.liveLowHolds = list;
                this.liveError = null;
            });
        } catch (error) {
            runInAction(() => {
                this.liveError = "Failed to load live low holds.";
            });
        } finally {
            runInAction(() => {
                this.liveLoading = false;
                this.liveLoaded = true;
            });
        }
    }

    public getLowHoldBySelectionConfigPrematch(selectionConfig: string): LowHoldBet | null {
        // Ищем low hold, у которого хотя бы у одного лега совпадает selection_config
        return this.prematchLowHolds.find(hold =>
            hold.legs.some(leg => leg.selection_config === selectionConfig)
        ) || null;
    }

    public getLowHoldBySelectionConfigLive(selectionConfig: string): LowHoldBet | null {
        return this.liveLowHolds.find(hold =>
            hold.legs.some(leg => leg.selection_config === selectionConfig)
        ) || null;
    }

    async fetchLowHoldBetLines(selection_config: string): Promise<void> {
        const req = ++this.linesRequest;
        this.linesLoading = true;
        this.linesError = null;
        this.selected_hold = null;
        this.selected_hold_bet_lines = null;

        let notFound = false;
        try {
            // Прямой переход по ссылке / F5: списки ещё не загружены — грузим
            if (!this.prematchLoaded) await this.fetchPrematchLowHolds();
            if (!this.liveLoaded) await this.fetchLowHoldsLive();

            const holdBetPrematch = this.getLowHoldBySelectionConfigPrematch(selection_config);
            const holdBetLive = holdBetPrematch ? null : this.getLowHoldBySelectionConfigLive(selection_config);
            const hold = holdBetPrematch ?? holdBetLive;

            if (!hold) {
                notFound = true;
                throw new Error("Low hold not found");
            }
            const tableName = holdBetPrematch ? 'event_odds' : 'event_odds_live';

            const url = new URL(`${API_BASE_URL}/odds/get-bet-lines`);
            url.searchParams.append('table_name', tableName);
            url.searchParams.append('selection_config', selection_config);

            const response = await fetch(url.toString(), {
                headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const data: { odds_lines?: MarketGroup[] } = await response.json();
            runInAction(() => {
                if (req !== this.linesRequest) return;
                this.selected_hold = hold;
                this.selected_hold_bet_lines = data.odds_lines ?? [];
            });
        } catch (error) {
            runInAction(() => {
                if (req !== this.linesRequest) return;
                this.linesError = notFound ? "Low hold not found." : "Failed to load bet lines.";
            });
        } finally {
            runInAction(() => {
                if (req !== this.linesRequest) return;
                this.linesLoading = false;
                this.linesLoadedFor = selection_config;
            });
        }
    }
}

export const lowHoldStore = new LowHoldStore();

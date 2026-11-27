import {makeAutoObservable, runInAction} from "mobx";

import MiddleBetResponse from "../odds/MiddleBetsResponse";
import {MiddleBet} from "../odds/MiddleBetsResponse";
import BetLinesResponse from "../BetLinesResponse"; // поправьте путь к BetLinesResponse

let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

class MiddleBetStore {
    prematchMiddles: MiddleBet[] = [];
    liveMiddles: MiddleBet[] = [];

    /** Идёт запрос */
    prematchLoading = false;
    liveLoading = false;

    /** Был хотя бы один завершённый запрос (для скелетона при первой загрузке) */
    prematchLoaded = false;
    liveLoaded = false;

    /** Текст последней ошибки или null */
    prematchError: string | null = null;
    liveError: string | null = null;

    /* ---------- Детали миддла (правая панель) ---------- */

    /** Линия первого плеча (legs[0]) и второго (legs[1]) */
    selected_bet_line1: BetLinesResponse["odds_lines"] | null = null;
    selected_bet_line2: BetLinesResponse["odds_lines2"] | null = null;

    linesLoading = false;
    linesError: string | null = null;
    /** id миддла, для которого загружены selected_bet_line1/2 */
    linesLoadedFor: string | null = null;

    /** Номер последнего запроса линий — чтобы устаревший ответ не перезаписал новый */
    private linesRequest = 0;

    constructor() {
        makeAutoObservable(this, {}, {autoBind: true})
    }

    /** Миддл по id из обоих списков; null — не найден (или списки ещё не загружены). */
    getMiddleById(id?: string): MiddleBet | null {
        if (!id) return null;
        return (
            this.prematchMiddles.find((m) => m.id === id) ??
            this.liveMiddles.find((m) => m.id === id) ??
            null
        );
    }

    /** Миддл, у которого есть плечо с этим selection_config. */
    getMiddleBySelectionConfig(selectionConfig?: string): MiddleBet | null {
        if (!selectionConfig) return null;
        const has = (m: MiddleBet) => m.legs.some((l) => l.selection_config === selectionConfig);
        return this.prematchMiddles.find(has) ?? this.liveMiddles.find(has) ?? null;
    }

    private async fetchMiddles(path: string): Promise<MiddleBet[]> {
        const response = await fetch(new URL(`${API_BASE_URL}${path}`), {
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
            },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: MiddleBetResponse = await response.json();
        return data.middle_bets ?? [];
    }

    async fetchPrematchMiddles(): Promise<void> {
        if (this.prematchLoading) return;
        this.prematchLoading = true;
        try {
            const list = await this.fetchMiddles("/odds/middles/pre-match");
            runInAction(() => {
                this.prematchMiddles = list;
                this.prematchError = null;
            });
        } catch (e) {
            runInAction(() => {
                this.prematchError = "Failed to load pre-match middles.";
            });
        } finally {
            runInAction(() => {
                this.prematchLoading = false;
                this.prematchLoaded = true;
            });
        }
    }

    async fetchLiveMiddles(): Promise<void> {
        if (this.liveLoading) return;
        this.liveLoading = true;
        try {
            const list = await this.fetchMiddles("/odds/middles/live");
            runInAction(() => {
                this.liveMiddles = list;
                this.liveError = null;
            });
        } catch (e) {
            runInAction(() => {
                this.liveError = "Failed to load live middles.";
            });
        } finally {
            runInAction(() => {
                this.liveLoading = false;
                this.liveLoaded = true;
            });
        }
    }

    private async requestBetLines(middleBet: MiddleBet): Promise<BetLinesResponse> {
        const url = new URL(`${API_BASE_URL}/odds/get-bet-lines-two-way`);
        url.searchParams.append('table_name', middleBet.table_name ?? "");
        url.searchParams.append('selection_config1', middleBet.legs[0].selection_config);
        url.searchParams.append('selection_config2', middleBet.legs[1].selection_config);
        const response = await fetch(url.toString(), {
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
            },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
    }

    /** Ваш метод — сигнатура прежняя. */
    async getMiddleBetlines(middleBet: MiddleBet): Promise<void> {
        try {
            const data = await this.requestBetLines(middleBet);
            runInAction(() => {
                this.selected_bet_line1 = data.odds_lines ?? [];
                this.selected_bet_line2 = data.odds_lines2 ?? [];
            });
        } catch (error) {
            runInAction(() => {
                this.linesError = "Failed to load bet lines.";
            });
        }
    }

    /**
     * Всё для панели деталей по id миддла:
     * при прямом переходе / F5 сначала грузит списки, потом находит миддл и его линии.
     */
    async loadMiddleDetails(id?: string): Promise<void> {
        const req = ++this.linesRequest;
        this.linesLoading = true;
        this.linesError = null;
        this.selected_bet_line1 = null;
        this.selected_bet_line2 = null;

        let notFound = false;
        try {
            if (!this.prematchLoaded) await this.fetchPrematchMiddles();
            if (!this.liveLoaded) await this.fetchLiveMiddles();

            const middle = this.getMiddleById(id);
            if (!middle || middle.legs.length < 2) {
                notFound = true;
                throw new Error("Middle not found");
            }

            const data = await this.requestBetLines(middle);
            runInAction(() => {
                if (req !== this.linesRequest) return;
                this.selected_bet_line1 = data.odds_lines ?? [];
                this.selected_bet_line2 = data.odds_lines2 ?? [];
            });
        } catch (error) {
            runInAction(() => {
                if (req !== this.linesRequest) return;
                this.linesError = notFound ? "Middle not found." : "Failed to load bet lines.";
            });
        } finally {
            runInAction(() => {
                if (req !== this.linesRequest) return;
                this.linesLoading = false;
                this.linesLoadedFor = id ?? null;
            });
        }
    }
}

export const middleStore = new MiddleBetStore();

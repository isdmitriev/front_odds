export interface ProviderPrice {
    bet_provider: string;
    price: number;
    bet_slip?: string | null;
}

export interface SelectionColumn {
    selection_kind: string;
    best: number;
    avg: number;
    prices: ProviderPrice[];
}

export default interface MarketGroup {
    market_config: string;
    line: number;
    is_player_market: boolean;
    player?: string | null;
    selections: SelectionColumn[];
}
export interface Outcome {
    outcomeName: string;
    parametr: number;
    price: number;

}

export interface OddMarkets {
market_conf:string;
outcomes:Outcome[]
}
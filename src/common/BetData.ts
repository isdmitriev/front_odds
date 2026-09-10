export default interface BetData {
    user_id: string; // uuid.UUID -> string (UUID as string)
    fixture_id: string;
    bet_provider: string;
    outcome_id: string;
    price: number;
    bet_sum: number;

    is_value_bet: boolean;
    ev: number;
}
export interface Event {
    fixture_id: string;
    tournament_id: string
    tournament_name: string;
    participant1_id: string;
    participant1_name: string;
    participant2_id: string;
    participant2_name: string;
    start_time: Date;
    has_odds: boolean;
}

export interface EventsList {
    events: Event[];
}







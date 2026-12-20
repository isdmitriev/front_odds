import React from "react";

import { CricketTournamentsSignals } from "../../common/BetSignals";
import SignalCard from "./SignalCard";
import SignalList from "./SignalList";

interface TournamentGroupProps {
    tournament: CricketTournamentsSignals;
    onOpenMatchSheet: (fixtureId: string) => void;
}

const TournamentGroup: React.FC<TournamentGroupProps> = ({ tournament, onOpenMatchSheet }) => {
    const count = tournament.bet_signals_amount ?? tournament.bet_signals.length;
    // a tournament with several matches, or a match with a long signal list, takes a full row
    const isWide =
        tournament.bet_signals.length > 1 ||
        tournament.bet_signals.some((e) => (e.all_signals?.length ?? 0) > 3);

    return (
        <section className={`sig-group${isWide ? " sig-group--wide" : ""}`}>
            <header className="sig-group__head">
                <h2 className="sig-group__title" title={tournament.tournament_name}>
                    {tournament.tournament_name}
                </h2>
                <span className="sig-group__count">
                    {count} {count === 1 ? "SIGNAL" : "SIGNALS"}
                </span>
            </header>

            <div className="sig-group__grid">
                {tournament.bet_signals.map((event) => (
                    <div className="sig-match" key={event.fixture_id}>
                        <SignalCard event={event} onOpenMatchSheet={onOpenMatchSheet} />
                        <SignalList event={event} onOpenMatchSheet={onOpenMatchSheet} />
                    </div>
                ))}
            </div>
        </section>
    );
};

export default TournamentGroup;

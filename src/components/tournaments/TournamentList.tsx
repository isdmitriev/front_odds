import React from 'react';
import './TournamentList.css';
import {Link} from 'react-router-dom';

export interface Tournament {
    tournament_id: number;
    tournament_name: string;
    category_name: string;
    future_fixtures: number;
    upcoming_fixtures: number;
    live_fixtures: number;
}

export interface TournamentsList {
    tournaments: Tournament[];
}

const TournamentList: React.FC<TournamentsList> = ({tournaments}) => {
    return (
        <div className="tournament-list">
            {tournaments.map((tournament) => (
                <div className="tournament-row" key={tournament.tournament_id}>
                    <div className="tournament-row__main">
                        <span className="tournament-row__category">{tournament.category_name}</span>
                        <span className="tournament-row__name">{tournament.tournament_name}</span>
                    </div>

                    <div className="tournament-row__badges">
                        {tournament.live_fixtures > 0 && (
                            <span className="badge badge--live">{tournament.live_fixtures} live</span>
                        )}
                        {tournament.upcoming_fixtures > 0 && (
                            <span className="badge">{tournament.upcoming_fixtures} upcoming</span>
                        )}
                        {tournament.future_fixtures > 0 && (
                            <span className="badge">{tournament.future_fixtures} future</span>
                        )}
                    </div>
                    <Link className="event-row__link" to={`/tournament/events/${tournament.tournament_id}`}>View
                        events</Link>


                </div>
            ))}
        </div>
    );
};

export default TournamentList;

import React from 'react';
import './EventList.css';
import {Link} from 'react-router-dom';

export interface Event {
    fixture_id: string;
    tournament_id: string;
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

const formatStartTime = (value: Date) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
};

const EventList: React.FC<EventsList> = ({events}) => {
    return (
        <div className="event-list">
            {events.map((event) => (
                <div className="event-row" key={event.fixture_id}>
                    <div className="event-row__top">
                        <span className="event-row__tournament">{event.tournament_name}</span>
                        <span className="event-row__time">{formatStartTime(event.start_time)}</span>
                    </div>

                    <div className="event-row__participants">
                        {event.participant1_name} <span className="event-row__vs">vs</span> {event.participant2_name}
                    </div>

                    {event.has_odds ? (

                        <Link className="event-row__link" to={`/odds/event-odds/${event.fixture_id}`}>View odds</Link>
                    ) : (
                        <span className="event-row__link is-disabled">View odds</span>
                    )}
                </div>
            ))}
        </div>
    );
};

export default EventList;

import React from 'react';
import './EventList.css';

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
  onSelectEvent?: (fixtureId: string) => void;
}

const formatStartTime = (value: Date) => {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const EventList: React.FC<EventsList> = ({ events, onSelectEvent }) => {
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

          <a
            href={`#fixture-${event.fixture_id}`}
            className={`event-row__link ${!event.has_odds ? 'is-disabled' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              if (event.has_odds) {
                onSelectEvent?.(event.fixture_id);
              }
            }}
          >
            View odds
          </a>
        </div>
      ))}
    </div>
  );
};

export default EventList;

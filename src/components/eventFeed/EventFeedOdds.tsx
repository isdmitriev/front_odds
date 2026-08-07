import EventFeedCard from './EventFeedCard';
import {useParams} from "react-router-dom";
import{EventFeed} from "./eventFeed";
export default function EventFeedOdds() {
    const { fixture_id } = useParams<{ fixture_id: string }>();

    const rawData = localStorage.getItem('feedData');
    const response = rawData ? JSON.parse(rawData) : null;
    const list: EventFeed[] = response?.odds?.odds_list ?? [];

    // приводим к строке — в данных id может быть числом
    const eventData = list.find(
        (ev) => String(ev.fixture_id) === String(fixture_id),
    );

    if (!eventData) {
        return <p>Событие не найдено. Вернитесь к списку и откройте матч заново.</p>;
    }

    return <EventFeedCard feed={eventData} />;
}




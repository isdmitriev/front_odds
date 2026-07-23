import React from 'react';
import {useEffect, useState} from 'react';
import {Event, EventsList} from "./event";
import {useParams} from 'react-router-dom';
import EventList from "./EventList";

export default function Events() {
    const [events, setEvents] = useState<Event[]>([]);
    const {tournament_id} = useParams<{ tournament_id: string }>();
    console.log(tournament_id);
    const rawData = localStorage.getItem('feedData');
    var data = JSON.parse(rawData || 'null');
    var data_events:Event[]=data.fixtures.fixtures;

    var result:Event[]=data_events.filter((ev)=>{
        return ev.tournament_id==tournament_id;

    });



    useEffect(() => {
        setEvents(result);
    }, []);


    return (<div>
        <EventList events={data_events}/>


    </div>);


}
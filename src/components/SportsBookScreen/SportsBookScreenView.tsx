import {useEffect, useMemo, useState} from "react";
import {Controller, SubmitHandler, useForm} from "react-hook-form";
import {CricketTournament,} from "../../common/CricketTournament";
import CricketTournamentsResponse from "../../common/CricketTournament"
import GroupedSelect, {SelectGroup} from "./GroupedSelect";
import OddsDataResponse from "../../common/odds/OddsDataResponse";
import OddsViewPanel from "./OddsViewPanel";
import "./SportsBookScreen.css";

import HttpClient from "../../common/HttpClient";

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
const CRICKET_TOURNAMENTS_URL = `${API_BASE_URL}/sharp-api/feed/tournaments/get-all`;

export interface MarketConfig {
    market_config: string;
    league_id: string;
    line_status: string;

}

const MainMarkets = ["1X2 outcome fulltime", "win-coin outcome fulltime", "winner outcome fulltime"];
const TotalMarkets = ["total runs fulltime", "total sixes fulltime", "total fours fulltime", "total run outs fulltime", "total runs first_inning","total runs second_inning"];
const PlayerProps = ["top-batter outcome fulltime", "top-bowler outcome fulltime", "top-player outcome fulltime"];

const toItems = (values: string[]) => values.map(v => ({label: v, value: v}));

// Новый тип рынков = новая строка здесь. Компонент и форму менять не нужно.
const MARKET_GROUPS: SelectGroup[] = [
    {title: "Main Markets", items: toItems(MainMarkets)},
    {title: "Total Markets", items: toItems(TotalMarkets)},
    {title: "Player Props", items: toItems(PlayerProps)},
];

const LINE_STATUS_GROUPS: SelectGroup[] = [{
    items: [
        {label: "All", value: "all"},
        {label: "Pre-Match", value: "prematch"},
        {label: "Live", value: "live"},
    ],
}];

const DEFAULT_VALUES: MarketConfig = {
    market_config: "",
    league_id: "",
    line_status: "all",
};


export default function SportsBookScreenView() {
    const [tournaments, setTournaments] = useState<CricketTournament[]>([]);
    const [searched, setSearched] = useState<MarketConfig | null>(null);
    const [oddsData, setOddsData] = useState<OddsDataResponse | null>(null);

    const {control, handleSubmit, formState: {errors}} = useForm<MarketConfig>({
        defaultValues: DEFAULT_VALUES,
    });

    useEffect(() => {

        async function getTournaments() {
            try {
                const response = await fetch(CRICKET_TOURNAMENTS_URL, {

                    headers: {
                        'Content-Type': 'application/json',

                        'ngrok-skip-browser-warning': 'true',
                    }
                });
                const data: CricketTournamentsResponse = await response.json();
                setTournaments(data.all_tournaments)
            } catch (ex) {

            }
        }

        getTournaments();

    }, []);

    const leagueGroups = useMemo<SelectGroup[]>(() => [{
        items: tournaments.map(t => ({label: t.tournament_name, value: t.tournament_name})),
    }], [tournaments]);

    const onSearch: SubmitHandler<MarketConfig> = async (values) => {
        console.log("search", values);
        let data: OddsDataResponse | null = await new HttpClient().getOddsByConfig(values);
        if (data) {
            setOddsData(data);
        }


        setSearched(values);
    };

    return (<div>
        <div className="sb-screen">
            <form id={"form"} className="sb-form" onSubmit={handleSubmit(onSearch)} noValidate>
                <div className="sb-field sb-field-market">
                    <Controller
                        name="market_config"
                        control={control}
                        rules={{required: true}}
                        render={({field, fieldState}) => (
                            <GroupedSelect
                                groups={MARKET_GROUPS}
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                placeholder="Market"
                                columns={2}
                                panelWidth={520}
                                invalid={!!fieldState.error}
                            />
                        )}
                    />
                </div>

                <div className="sb-field sb-field-league">
                    <Controller
                        name="league_id"
                        control={control}
                        rules={{required: true}}
                        render={({field, fieldState}) => (
                            <GroupedSelect
                                groups={leagueGroups}
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                placeholder="League"
                                panelWidth={320}
                                invalid={!!fieldState.error}
                                emptyText="Турниры не загружены"
                            />
                        )}
                    />
                </div>

                <div className="sb-field sb-field-status">
                    <Controller
                        name="line_status"
                        control={control}
                        rules={{required: true}}
                        render={({field, fieldState}) => (
                            <GroupedSelect
                                groups={LINE_STATUS_GROUPS}
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                placeholder="Line status"
                                invalid={!!fieldState.error}
                            />
                        )}
                    />
                </div>

                <button type="submit" className="sb-search">Search</button>
            </form>

            {(errors.market_config || errors.league_id || errors.line_status) && (
                <p className="sb-error">Choose intresting data and send Search</p>
            )}

            {/*<div id="resultpanel" className="sb-result">*/}
            {/*    /!* Временно: показываем значения формы, чтобы проверить, что она работает *!/*/}
            {/*    {searched*/}
            {/*        ? <pre>{JSON.stringify(searched, null, 2)}</pre>*/}
            {/*        : <span className="sb-result-empty">Выберите параметры и нажмите Search</span>}*/}
            {/*</div>*/}

        </div>
        <div>
            <OddsViewPanel odds={oddsData}/>

        </div>
    </div>);


}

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
const CRICKET_TOURNAMENTS_LIVE_URL = `${API_BASE_URL}/feed/tournaments/get-live`;

export interface MarketConfig {
    market_config: string;
    league_id: string;
    league_id_live: string;
    line_status: string;

}

const MainMarkets = ["team with top bowler outcome result","team with top batsman outcome result","1X2 outcome fulltime", "win-coin outcome fulltime", "winner outcome fulltime"];
const TotalMarkets = ["total runs fulltime","total ducks fulltime", "total sixes fulltime", "total fours fulltime", "total run outs fulltime", "total runs first_inning","total runs second_inning"];
const PlayerProps = ["top-batsman outcome fulltime", "top-bowler outcome fulltime", "top-player outcome fulltime"];
const TeamTotals=["team-total-team1 runs fulltime", "team-total-team2 runs fulltime"];
const PlayerTotals=["total-player runs fulltime","total-player fours fulltime","total-player sixes fulltime"];
const toItems = (values: string[]) => values.map(v => ({label: v, value: v}));

// Новый тип рынков = новая строка здесь. Компонент и форму менять не нужно.
const MARKET_GROUPS: SelectGroup[] = [
    {title: "Main Markets", items: toItems(MainMarkets)},
    {title: "Total Markets", items: toItems(TotalMarkets)},
    {title:"Player Totals", items: toItems(PlayerTotals)},
    {title: "Player Props", items: toItems(PlayerProps)},
    {title:"Team Totals", items: toItems(TeamTotals)},
];

const LINE_STATUS_GROUPS: SelectGroup[] = [{
    items: [
        {label: "Pre-Match", value: "prematch"},
        {label: "Live", value: "live"},
    ],
}];

const DEFAULT_VALUES: MarketConfig = {
    market_config: "",
    league_id: "",
    league_id_live: "",
    line_status: "prematch",
};


export default function SportsBookScreenView() {
    const [tournaments, setTournaments] = useState<CricketTournament[]>([]);
    const [liveTournaments, setLiveTournaments] = useState<CricketTournament[]>([]);
    const [searched, setSearched] = useState<MarketConfig | null>(null);
    const [oddsData, setOddsData] = useState<OddsDataResponse | null>(null);

    const {control, handleSubmit, setValue, clearErrors, formState: {errors}} = useForm<MarketConfig>({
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
        async function getTournamentsLive() {
            try {
                const response = await fetch(CRICKET_TOURNAMENTS_LIVE_URL, {

                    headers: {
                        'Content-Type': 'application/json',

                        'ngrok-skip-browser-warning': 'true',
                    }
                });
                const data: CricketTournamentsResponse = await response.json();
                setLiveTournaments(data.all_tournaments);
            } catch (ex) {

            }
        }

        getTournaments();
        getTournamentsLive();

    }, []);

    const leagueGroups = useMemo<SelectGroup[]>(() => [{
        items: tournaments.map(t => ({label: t.tournament_name, value: t.tournament_name})),
    }], [tournaments]);

    const liveLeagueGroups = useMemo<SelectGroup[]>(() => [{
        items: liveTournaments.map(t => ({label: t.tournament_name, value: t.tournament_name})),
    }], [liveTournaments]);

    // Должен быть выбран ровно один турнир: прематч или live.
    const requireOneLeague = (_: string, values: MarketConfig) =>
        !!values.league_id || !!values.league_id_live;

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
                        rules={{validate: requireOneLeague}}
                        render={({field, fieldState}) => (
                            <GroupedSelect
                                groups={leagueGroups}
                                value={field.value}
                                onChange={(v) => {
                                    field.onChange(v);
                                    setValue("league_id_live", "");
                                    clearErrors(["league_id", "league_id_live"]);
                                }}
                                onBlur={field.onBlur}
                                placeholder="League"
                                panelWidth={320}
                                invalid={!!fieldState.error}
                                emptyText="Турниры не загружены"
                            />
                        )}
                    />
                </div>

                <div className="sb-field sb-field-league">
                    <Controller
                        name="league_id_live"
                        control={control}
                        rules={{validate: requireOneLeague}}
                        render={({field, fieldState}) => (
                            <GroupedSelect
                                groups={liveLeagueGroups}
                                value={field.value}
                                onChange={(v) => {
                                    field.onChange(v);
                                    setValue("league_id", "");
                                    clearErrors(["league_id", "league_id_live"]);
                                }}
                                onBlur={field.onBlur}
                                placeholder="Live League"
                                panelWidth={320}
                                invalid={!!fieldState.error}
                                emptyText="Live-турниры не загружены"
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

            {(errors.market_config || errors.league_id || errors.league_id_live || errors.line_status) && (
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

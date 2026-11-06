import {useParams} from "react-router-dom";
import{sheduleStore} from "../../../common/store/SheduleStore";
import {CricketTeam} from "../../../common/CricketTeamResponse";
import {observer} from "mobx-react-lite";
import TeamPlayers from "./TeamPlayers";

const TeamPlayersView = observer(() => {
    const { team_id } = useParams<{ team_id: string }>();

    // Подстраиваем тип под возможный undefined и конвертируем id в number (если id команды — число)
    const team: CricketTeam | undefined = team_id
        ? sheduleStore.getTeamById(team_id) // или просто team_id, если id строковый
        : undefined;

    if (!team) {
        return <div>Team not found</div>;
    }

    return (
        <div>
            <TeamPlayers team={team}/>

        </div>
    );
});

export default TeamPlayersView;
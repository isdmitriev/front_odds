import HttpClient from "../../../common/HttpClient";
import UserBetsResponse from "../../../common/UserBetsResponse";
import {UserBets} from "../../../common/UserBetsResponse";
import {useState, useEffect} from "react";
import UserBetsTable from "./UserBetsTable";

export default function UserBetsView() {
    const [bets, setBets] = useState<UserBets[]>([]);

    useEffect(() => {
            async function loadBets() {


                try {
                    const token = localStorage.getItem('access_token');
                    const data: UserBetsResponse | string = await new HttpClient().getUserBetsResponse(token ?? "");

                    if (typeof data === "string") {

                    } else {
                        setBets(data.all_user_bets);
                    }

                } catch (err) {

                }
            }

            loadBets();
        }

        , []);
    return (<div>
        <UserBetsTable bets={bets}/>
    </div>)


}
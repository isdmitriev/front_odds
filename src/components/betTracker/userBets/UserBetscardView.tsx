import {useEffect,useState} from "react";
import {UserBets} from "../../../common/UserBetsResponse";
import {ApiClient} from "../../../common/apiClient/ApiClient";
import UserBetsResponse from "../../../common/UserBetsResponse";
import {useNavigate} from "react-router-dom";
import UserBetsList from "./UserBetsList";
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
export default function UserBetscardView() {
    const [bets, setBets] = useState<UserBets[]>([]);
    const navigate=useNavigate();

    useEffect(() => {
        let cancelled = false;
        async function  getUserBets(){

            const bets:UserBetsResponse|null=await new ApiClient(navigate).getResponseData<UserBetsResponse>(`${API_BASE_URL}/bets/all-user-bets`, navigate)
            if(!cancelled && bets!=null){
                setBets(bets.all_user_bets);
            }


        }
        getUserBets();

        return () => {
            cancelled = true;
        };
    },[navigate]);

    return(<div><UserBetsList bets={bets}/>

    </div>)

}
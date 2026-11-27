import {middleStore} from "../../common/store/MiddleBetStore";
import {observer} from "mobx-react-lite";
import {useEffect} from "react";

const MiddleBetView=observer(()=>{
    useEffect(() => {
        middleStore.fetchLiveMiddles();
        middleStore.fetchPrematchMiddles();
    }, []);

    return (<div>

    </div>);
});
export default MiddleBetView;
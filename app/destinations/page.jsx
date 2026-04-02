import { getAllStructuredTourData } from '../home-components/sqdata/getData';
import Popdestinations from "../home-components/popdestinations/page.jsx";
import './destinations.css';
import ModalPopup from '../popup/page';

export default async function destinations() {
    const data = await getAllStructuredTourData();
    return (
        <> 
            <ModalPopup />
            <div className="destination-main-container">
                <Popdestinations data={data} />
            </div>
        </>
    );
}
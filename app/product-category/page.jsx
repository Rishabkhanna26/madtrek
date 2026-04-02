import Header from './destination/des-header/page.jsx';
import SinglePage from './destination/des-singlepage/page.jsx';

export default function DestinationPage(data) {
    const categoryName = data?.data?.category_name || 'Unknown Destination';
    const categoryImage = data?.data?.category_image || '/images/placeholder.jpg';

    return (
        <div>
            <Header name={categoryName} src={categoryImage} />
            <SinglePage data={data} />
        </div>
    );
}
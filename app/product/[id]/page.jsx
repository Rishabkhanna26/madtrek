import ProductsClient from '../ProductsClient';
import { getProductData,getTourPackages } from '../trek-components/sqdata/getData';

export default async function Page(props) {
  const params = await props.params;
  const { id } = params;

  const data = await getProductData(id);
  const pack = await getTourPackages(id);

  if (!data) {
    return <div>404 – Product not found</div>;
  }

  return (
    <>
      <ProductsClient data={data} pack={pack} />
    </>
  );
}

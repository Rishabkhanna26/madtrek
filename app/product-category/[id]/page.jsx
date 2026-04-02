import Destinations from '../page';
import { getProductsByCategory } from '../destination/des-data/getDesData';

export default async function Page({ params }) {
  const { id } = params;

  const data = await getProductsByCategory(id);

  if (!data) {
    return <div>404 – Product not found</div>;
  }

  return <Destinations data={data} />;
}

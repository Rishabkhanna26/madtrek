import { getAllProductIds, getProductData } from '../../home-components/sqdata/getData';

export async function GET() {

  const ids = await getAllProductIds();

  const treksRaw = await Promise.all(ids.map(getProductData));


  return new Response(JSON.stringify(treksRaw), {
    headers: { 'Content-Type': 'application/json' }
  });
}

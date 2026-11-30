import type { PageLoad } from './$types';
import { getProducts } from '#lib/api/products';

export const load: PageLoad = async ({ fetch }) => {
	const products = await getProducts(fetch);
	return { products };
};

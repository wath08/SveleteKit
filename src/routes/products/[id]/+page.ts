import type { PageLoad } from './$types';
import { getProductById } from '#lib/api/products';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params, fetch }) => {
	try {
		const product = await getProductById(params.id, fetch);
		return { product };
	} catch (err: unknown) {
		const msg = err instanceof Error ? err.message : 'Product not found';
		throw error(404, msg);
	}
};

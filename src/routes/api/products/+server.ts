import { json, type RequestHandler } from '@sveltejs/kit';
import { getAllProducts, createProduct } from '#lib/server/mockProducts';
import type { ProductInput } from '#lib/types';

export const GET: RequestHandler = async () => {
	const products = getAllProducts();
	return json(products, { status: 200 });
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { title, price, description, category, image } = body;

		if (
			!title ||
			price === undefined ||
			isNaN(Number(price)) ||
			!description ||
			!category ||
			!image
		) {
			return json(
				{ error: 'All fields (title, price, description, category, image) are required' },
				{ status: 400 }
			);
		}

		const input: ProductInput = {
			title: String(title).trim(),
			price: Number(price),
			description: String(description).trim(),
			category: String(category).trim(),
			image: String(image).trim()
		};

		const created = createProduct(input);
		return json(created, { status: 201 });
	} catch {
		return json({ error: 'Invalid JSON body' }, { status: 400 });
	}
};

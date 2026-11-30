import { json, type RequestHandler } from '@sveltejs/kit';
import { getProductById, updateProduct, deleteProduct } from '#lib/server/mockProducts';
import type { ProductInput } from '#lib/types';

export const GET: RequestHandler = async ({ params }) => {
	const id = Number(params.id);
	if (!params.id || isNaN(id)) {
		return json({ error: 'Invalid product ID' }, { status: 400 });
	}

	const product = getProductById(id);
	if (!product) {
		return json({ error: 'Product not found' }, { status: 404 });
	}

	return json(product, { status: 200 });
};

export const PUT: RequestHandler = async ({ params, request }) => {
	const id = Number(params.id);
	if (!params.id || isNaN(id)) {
		return json({ error: 'Invalid product ID' }, { status: 400 });
	}

	try {
		const body = await request.json();
		const updateData: Partial<ProductInput> = {};

		if (body.title !== undefined) updateData.title = String(body.title).trim();
		if (body.price !== undefined) {
			const priceNum = Number(body.price);
			if (isNaN(priceNum)) return json({ error: 'Price must be a valid number' }, { status: 400 });
			updateData.price = priceNum;
		}
		if (body.description !== undefined) updateData.description = String(body.description).trim();
		if (body.category !== undefined) updateData.category = String(body.category).trim();
		if (body.image !== undefined) updateData.image = String(body.image).trim();

		const updated = updateProduct(id, updateData);
		if (!updated) {
			return json({ error: 'Product not found' }, { status: 404 });
		}

		return json(updated, { status: 200 });
	} catch {
		return json({ error: 'Invalid JSON body' }, { status: 400 });
	}
};

export const DELETE: RequestHandler = async ({ params }) => {
	const id = Number(params.id);
	if (!params.id || isNaN(id)) {
		return json({ error: 'Invalid product ID' }, { status: 400 });
	}

	const deleted = deleteProduct(id);
	if (!deleted) {
		return json({ error: 'Product not found' }, { status: 404 });
	}

	return json(deleted, { status: 200 });
};

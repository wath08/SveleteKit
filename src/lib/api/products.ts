import { PUBLIC_API_BASE_URL } from '$env/static/public';
import type { Product, ProductInput } from '#lib/types';

export async function getProducts(fetchFn: typeof fetch = fetch): Promise<Product[]> {
	const res = await fetchFn(`${PUBLIC_API_BASE_URL}/products`);
	if (!res.ok) {
		throw new Error(`Failed to fetch products: ${res.statusText}`);
	}
	return res.json();
}

export async function getProductById(
	id: number | string,
	fetchFn: typeof fetch = fetch
): Promise<Product> {
	const res = await fetchFn(`${PUBLIC_API_BASE_URL}/products/${id}`);
	if (!res.ok) {
		throw new Error(`Failed to fetch product ${id}: ${res.statusText}`);
	}
	return res.json();
}

export async function createProduct(
	data: ProductInput,
	fetchFn: typeof fetch = fetch
): Promise<Product> {
	const res = await fetchFn(`${PUBLIC_API_BASE_URL}/products`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(data)
	});
	if (!res.ok) {
		const err = await res.json().catch(() => ({}));
		throw new Error(err.error || `Failed to create product: ${res.statusText}`);
	}
	return res.json();
}

export async function updateProduct(
	id: number | string,
	data: Partial<ProductInput>,
	fetchFn: typeof fetch = fetch
): Promise<Product> {
	const res = await fetchFn(`${PUBLIC_API_BASE_URL}/products/${id}`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(data)
	});
	if (!res.ok) {
		const err = await res.json().catch(() => ({}));
		throw new Error(err.error || `Failed to update product: ${res.statusText}`);
	}
	return res.json();
}

export async function deleteProduct(
	id: number | string,
	fetchFn: typeof fetch = fetch
): Promise<Product> {
	const res = await fetchFn(`${PUBLIC_API_BASE_URL}/products/${id}`, {
		method: 'DELETE'
	});
	if (!res.ok) {
		const err = await res.json().catch(() => ({}));
		throw new Error(err.error || `Failed to delete product: ${res.statusText}`);
	}
	return res.json();
}

import type { Product, ProductInput } from '#lib/types';

let nextId = 7;

let products: Product[] = [
	{
		id: 1,
		title: 'Fjallraven - Foldsack No. 1 Backpack',
		price: 109.95,
		description: 'Your perfect pack for everyday use and walks in the forest. Stash your laptop in the padded sleeve.',
		category: "men's clothing",
		image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80'
	},
	{
		id: 2,
		title: 'Mens Casual Premium Slim Fit T-Shirts',
		price: 22.3,
		description: 'Slim-fitting style, contrast raglan long sleeve, three-button henley placket, light weight soft fabric.',
		category: "men's clothing",
		image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80'
	},
	{
		id: 3,
		title: 'Mens Cotton Jacket',
		price: 55.99,
		description: 'Great outerwear jackets for Spring/Autumn/Winter, suitable for many occasions such as working or hiking.',
		category: "men's clothing",
		image: 'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=600&q=80'
	},
	{
		id: 4,
		title: 'Solid Gold Petite Micropave Ring',
		price: 168.0,
		description: 'Satisfaction Guaranteed. Return or exchange any order within 30 days. Designed and sold exclusively.',
		category: 'jewelery',
		image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80'
	},
	{
		id: 5,
		title: 'WD 2TB Elements Portable External Hard Drive',
		price: 64.0,
		description: 'USB 3.0 and USB 2.0 Compatibility Fast data transfers Improve PC Performance High Capacity.',
		category: 'electronics',
		image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=600&q=80'
	},
	{
		id: 6,
		title: 'SanDisk SSD PLUS 1TB Internal SSD',
		price: 109.0,
		description: 'Easy upgrade for faster boot up, shutdown, application load and response. Boosts burst write performance.',
		category: 'electronics',
		image: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?auto=format&fit=crop&w=600&q=80'
	}
];

export function getAllProducts(): Product[] {
	return [...products];
}

export function getProductById(id: number): Product | undefined {
	return products.find((p) => p.id === id);
}

export function createProduct(input: ProductInput): Product {
	const newProduct: Product = {
		id: nextId++,
		...input
	};
	products.unshift(newProduct);
	return newProduct;
}

export function updateProduct(id: number, input: Partial<ProductInput>): Product | null {
	const index = products.findIndex((p) => p.id === id);
	if (index === -1) return null;

	products[index] = {
		...products[index],
		...input,
		id
	};
	return products[index];
}

export function deleteProduct(id: number): Product | null {
	const index = products.findIndex((p) => p.id === id);
	if (index === -1) return null;

	const [deleted] = products.splice(index, 1);
	return deleted;
}

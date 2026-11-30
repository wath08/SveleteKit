export interface Product {
	id: number;
	title: string;
	price: number;
	description: string;
	category: string;
	image: string;
}

export type ProductInput = Omit<Product, 'id'>;

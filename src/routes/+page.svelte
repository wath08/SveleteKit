<script lang="ts">
	import type { PageData } from './$types';
	import { createProduct, deleteProduct } from '#lib/api/products';
	import type { Product, ProductInput } from '#lib/types';

	let { data }: { data: PageData } = $props();

	// Reactive local state for products
	let products = $state<Product[]>([]);

	// Synchronize when page data loads/changes
	$effect(() => {
		products = data.products;
	});

	// Filter and search state
	let search = $state('');
	let selectedCategory = $state('all');

	// Computed category list
	let categories = $derived<string[]>(['all', ...new Set(products.map((p: Product) => p.category))]);

	// Filtered products list
	let filteredProducts = $derived<Product[]>(
		products.filter((p: Product) => {
			const matchesCategory =
				selectedCategory === 'all' || p.category.toLowerCase() === selectedCategory.toLowerCase();
			const matchesSearch =
				p.title.toLowerCase().includes(search.toLowerCase()) ||
				p.description.toLowerCase().includes(search.toLowerCase());
			return matchesCategory && matchesSearch;
		})
	);

	// Create Product Form State
	let showCreateForm = $state(false);
	let newTitle = $state('');
	let newPrice = $state<number | string>('');
	let newCategory = $state('');
	let newDescription = $state('');
	let newImage = $state('');
	let isSubmitting = $state(false);
	let formError = $state<string | null>(null);
	let formSuccess = $state<string | null>(null);
	let deletingId = $state<number | null>(null);

	async function handleCreate(e: SubmitEvent) {
		e.preventDefault();
		formError = null;
		formSuccess = null;

		if (!newTitle.trim() || !newPrice || !newCategory.trim() || !newDescription.trim()) {
			formError = 'Please fill out all required fields.';
			return;
		}

		isSubmitting = true;
		try {
			const input: ProductInput = {
				title: newTitle.trim(),
				price: Number(newPrice),
				category: newCategory.trim(),
				description: newDescription.trim(),
				image:
					newImage.trim() ||
					'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
			};

			const created = await createProduct(input);
			products = [created, ...products];

			// Reset form
			newTitle = '';
			newPrice = '';
			newCategory = '';
			newDescription = '';
			newImage = '';
			formSuccess = `Product "${created.title}" created successfully!`;
			setTimeout(() => {
				formSuccess = null;
				showCreateForm = false;
			}, 1500);
		} catch (err: unknown) {
			formError = err instanceof Error ? err.message : 'Failed to create product';
		} finally {
			isSubmitting = false;
		}
	}

	async function handleDelete(id: number, title: string) {
		if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

		deletingId = id;
		try {
			await deleteProduct(id);
			products = products.filter((p: Product) => p.id !== id);
		} catch (err: unknown) {
			alert(err instanceof Error ? err.message : 'Failed to delete product');
		} finally {
			deletingId = null;
		}
	}
</script>

<div class="page-header">
	<div>
		<h1>Products Catalog</h1>
		<p class="subtitle">
			Live data rendered from <code>/api/products</code> (Mock API with SvelteKit Runes)
		</p>
	</div>
	<button class="btn btn-primary" onclick={() => (showCreateForm = !showCreateForm)}>
		{showCreateForm ? '✕ Close Form' : '+ Add New Product'}
	</button>
</div>

{#if showCreateForm}
	<section class="create-card">
		<h2>Add New Product (POST /api/products)</h2>
		{#if formError}
			<div class="alert alert-error">{formError}</div>
		{/if}
		{#if formSuccess}
			<div class="alert alert-success">{formSuccess}</div>
		{/if}

		<form onsubmit={handleCreate}>
			<div class="form-grid">
				<div class="form-group">
					<label for="title">Title *</label>
					<input id="title" type="text" bind:value={newTitle} placeholder="Product title" required />
				</div>

				<div class="form-group">
					<label for="price">Price ($) *</label>
					<input
						id="price"
						type="number"
						step="0.01"
						min="0"
						bind:value={newPrice}
						placeholder="0.00"
						required
					/>
				</div>

				<div class="form-group">
					<label for="category">Category *</label>
					<input
						id="category"
						type="text"
						bind:value={newCategory}
						placeholder="e.g. electronics, clothing"
						required
					/>
				</div>

				<div class="form-group">
					<label for="image">Image URL</label>
					<input
						id="image"
						type="url"
						bind:value={newImage}
						placeholder="https://... (or leave empty for default)"
					/>
				</div>
			</div>

			<div class="form-group" style="margin-top: 1rem;">
				<label for="desc">Description *</label>
				<textarea
					id="desc"
					rows="3"
					bind:value={newDescription}
					placeholder="Detailed product description..."
					required
				></textarea>
			</div>

			<div class="form-actions">
				<button type="submit" class="btn btn-primary" disabled={isSubmitting}>
					{isSubmitting ? 'Creating...' : 'Submit to API (POST)'}
				</button>
				<button
					type="button"
					class="btn btn-secondary"
					onclick={() => (showCreateForm = false)}
					disabled={isSubmitting}
				>
					Cancel
				</button>
			</div>
		</form>
	</section>
{/if}

<div class="controls-bar">
	<div class="search-box">
		<span class="search-icon">🔍</span>
		<input type="text" bind:value={search} placeholder="Search by title or description..." />
		{#if search}
			<button class="clear-btn" onclick={() => (search = '')}>✕</button>
		{/if}
	</div>

	<div class="category-tabs">
		{#each categories as cat (cat)}
			<button
				class="tab {selectedCategory === cat ? 'active' : ''}"
				onclick={() => (selectedCategory = cat)}
			>
				{cat.toUpperCase()}
			</button>
		{/each}
	</div>
</div>

<div class="meta-row">
	<span>Showing <strong>{filteredProducts.length}</strong> of {products.length} products</span>
</div>

{#if filteredProducts.length === 0}
	<div class="empty-state">
		<p>No products match your search or filter.</p>
		<button
			class="btn btn-secondary"
			onclick={() => {
				search = '';
				selectedCategory = 'all';
			}}
		>
			Reset Filters
		</button>
	</div>
{:else}
	<div class="products-grid">
		{#each filteredProducts as product (product.id)}
			<article class="product-card">
				<div class="card-image-wrapper">
					<img src={product.image} alt={product.title} loading="lazy" />
					<span class="category-pill">{product.category}</span>
				</div>

				<div class="card-body">
					<h3 class="product-title" title={product.title}>
						<a href="/products/{product.id}">{product.title}</a>
					</h3>
					<p class="product-desc">{product.description}</p>
					<div class="card-footer">
						<span class="product-price">${product.price.toFixed(2)}</span>
						<div class="actions">
							<a href="/products/{product.id}" class="btn btn-sm btn-outline">Edit / View</a>
							<button
								class="btn btn-sm btn-danger"
								onclick={() => handleDelete(product.id, product.title)}
								disabled={deletingId === product.id}
							>
								{deletingId === product.id ? 'Deleting...' : 'Delete'}
							</button>
						</div>
					</div>
				</div>
			</article>
		{/each}
	</div>
{/if}

<style>
	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 1rem;
		margin-bottom: 2rem;
	}

	h1 {
		margin: 0 0 0.35rem 0;
		font-size: 2rem;
		font-weight: 800;
		color: #0f172a;
	}

	.subtitle {
		margin: 0;
		color: #64748b;
		font-size: 0.95rem;
	}

	.subtitle code {
		background: #e2e8f0;
		padding: 0.2rem 0.4rem;
		border-radius: 4px;
		color: #0369a1;
	}

	.btn {
		cursor: pointer;
		border: none;
		border-radius: 8px;
		padding: 0.65rem 1.25rem;
		font-weight: 600;
		font-size: 0.9rem;
		transition: all 0.15s ease;
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.btn-primary {
		background: #ff3e00;
		color: #ffffff;
	}

	.btn-primary:hover:not(:disabled) {
		background: #e03700;
		transform: translateY(-1px);
	}

	.btn-secondary {
		background: #e2e8f0;
		color: #334155;
	}

	.btn-secondary:hover:not(:disabled) {
		background: #cbd5e1;
	}

	.btn-outline {
		background: transparent;
		color: #0284c7;
		border: 1px solid #bae6fd;
	}

	.btn-outline:hover {
		background: #f0f9ff;
	}

	.btn-danger {
		background: #fee2e2;
		color: #dc2626;
	}

	.btn-danger:hover:not(:disabled) {
		background: #fecaca;
	}

	.btn-sm {
		padding: 0.4rem 0.75rem;
		font-size: 0.8rem;
		border-radius: 6px;
	}

	.btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.create-card {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		padding: 1.5rem;
		margin-bottom: 2rem;
		box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
	}

	.create-card h2 {
		margin-top: 0;
		margin-bottom: 1rem;
		font-size: 1.25rem;
		color: #1e293b;
	}

	.form-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 1rem;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.form-group label {
		font-size: 0.85rem;
		font-weight: 600;
		color: #475569;
	}

	.form-group input,
	.form-group textarea {
		padding: 0.6rem 0.75rem;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		font-family: inherit;
		font-size: 0.9rem;
		outline: none;
		transition: border-color 0.15s;
	}

	.form-group input:focus,
	.form-group textarea:focus {
		border-color: #ff3e00;
		box-shadow: 0 0 0 3px rgba(255, 62, 0, 0.1);
	}

	.form-actions {
		display: flex;
		gap: 0.75rem;
		margin-top: 1.25rem;
	}

	.alert {
		padding: 0.75rem 1rem;
		border-radius: 8px;
		margin-bottom: 1rem;
		font-size: 0.9rem;
	}

	.alert-error {
		background: #fee2e2;
		color: #991b1b;
		border: 1px solid #fecaca;
	}

	.alert-success {
		background: #dcfce7;
		color: #166534;
		border: 1px solid #bbf7d0;
	}

	.controls-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1rem;
	}

	.search-box {
		position: relative;
		flex: 1;
		min-width: 260px;
		max-width: 450px;
	}

	.search-box input {
		width: 100%;
		padding: 0.65rem 2.2rem 0.65rem 2.4rem;
		border: 1px solid #cbd5e1;
		border-radius: 9999px;
		font-size: 0.9rem;
		outline: none;
		background: #ffffff;
	}

	.search-box input:focus {
		border-color: #ff3e00;
	}

	.search-icon {
		position: absolute;
		left: 0.85rem;
		top: 50%;
		transform: translateY(-50%);
		font-size: 0.85rem;
		pointer-events: none;
	}

	.clear-btn {
		position: absolute;
		right: 0.85rem;
		top: 50%;
		transform: translateY(-50%);
		background: none;
		border: none;
		cursor: pointer;
		color: #94a3b8;
		font-size: 0.9rem;
	}

	.category-tabs {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.tab {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		padding: 0.4rem 0.85rem;
		border-radius: 9999px;
		font-size: 0.8rem;
		font-weight: 600;
		cursor: pointer;
		color: #64748b;
		transition: all 0.15s;
	}

	.tab:hover {
		color: #0f172a;
		border-color: #cbd5e1;
	}

	.tab.active {
		background: #0f172a;
		color: #ffffff;
		border-color: #0f172a;
	}

	.meta-row {
		margin-bottom: 1.5rem;
		font-size: 0.85rem;
		color: #64748b;
	}

	.products-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1.5rem;
	}

	.product-card {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		transition: transform 0.15s, box-shadow 0.15s;
	}

	.product-card:hover {
		transform: translateY(-3px);
		box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.08);
	}

	.card-image-wrapper {
		height: 200px;
		position: relative;
		background: #f1f5f9;
		overflow: hidden;
	}

	.card-image-wrapper img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.3s;
	}

	.product-card:hover .card-image-wrapper img {
		transform: scale(1.05);
	}

	.category-pill {
		position: absolute;
		top: 0.75rem;
		left: 0.75rem;
		background: rgba(15, 23, 42, 0.85);
		color: #ffffff;
		padding: 0.2rem 0.6rem;
		border-radius: 9999px;
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		backdrop-filter: blur(4px);
	}

	.card-body {
		padding: 1.25rem;
		display: flex;
		flex-direction: column;
		flex: 1;
	}

	.product-title {
		margin: 0 0 0.5rem 0;
		font-size: 1.05rem;
		font-weight: 700;
		line-height: 1.35;
	}

	.product-title a {
		text-decoration: none;
		color: #0f172a;
	}

	.product-title a:hover {
		color: #ff3e00;
	}

	.product-desc {
		margin: 0 0 1rem 0;
		color: #64748b;
		font-size: 0.875rem;
		line-height: 1.5;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
		flex: 1;
	}

	.card-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 0.85rem;
		border-top: 1px solid #f1f5f9;
	}

	.product-price {
		font-size: 1.25rem;
		font-weight: 800;
		color: #0f172a;
	}

	.actions {
		display: flex;
		gap: 0.4rem;
	}

	.empty-state {
		text-align: center;
		padding: 4rem 1rem;
		background: #ffffff;
		border-radius: 12px;
		border: 1px dashed #cbd5e1;
	}

	.empty-state p {
		color: #64748b;
		margin-bottom: 1rem;
	}
</style>

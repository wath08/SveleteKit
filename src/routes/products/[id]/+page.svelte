<script lang="ts">
	import type { PageData } from './$types';
	import { updateProduct } from '#lib/api/products';
	import type { Product, ProductInput } from '#lib/types';

	let { data }: { data: PageData } = $props();

	// Reactive local state for the product
	let currentProduct = $state<Product | null>(null);
	let product = $derived(currentProduct ?? data.product);

	let isEditing = $state(false);
	let editTitle = $state('');
	let editPrice = $state<number | string>('');
	let editCategory = $state('');
	let editDescription = $state('');
	let editImage = $state('');

	$effect(() => {
		if (!isEditing) {
			editTitle = product.title;
			editPrice = product.price;
			editCategory = product.category;
			editDescription = product.description;
			editImage = product.image;
		}
	});

	let isUpdating = $state(false);
	let updateError = $state<string | null>(null);
	let updateSuccess = $state<string | null>(null);

	function startEditing() {
		editTitle = product.title;
		editPrice = product.price;
		editCategory = product.category;
		editDescription = product.description;
		editImage = product.image;
		updateError = null;
		updateSuccess = null;
		isEditing = true;
	}

	function cancelEditing() {
		isEditing = false;
		updateError = null;
	}

	async function handleUpdate(e: SubmitEvent) {
		e.preventDefault();
		updateError = null;
		updateSuccess = null;

		if (!editTitle.trim() || !editPrice || !editCategory.trim() || !editDescription.trim()) {
			updateError = 'Please fill out all required fields.';
			return;
		}

		isUpdating = true;
		try {
			const updateData: Partial<ProductInput> = {
				title: editTitle.trim(),
				price: Number(editPrice),
				category: editCategory.trim(),
				description: editDescription.trim(),
				image: editImage.trim() || product.image
			};

			const updated = await updateProduct(product.id, updateData);
			currentProduct = updated;
			updateSuccess = 'Product updated successfully!';
			setTimeout(() => {
				updateSuccess = null;
				isEditing = false;
			}, 1200);
		} catch (err: unknown) {
			updateError = err instanceof Error ? err.message : 'Failed to update product';
		} finally {
			isUpdating = false;
		}
	}
</script>

<div class="breadcrumb">
	<a href="/">← Back to All Products</a>
</div>

<div class="detail-container">
	<div class="product-visual">
		<img src={product.image} alt={product.title} />
		<div class="badge-overlay">{product.category}</div>
	</div>

	<div class="product-info-panel">
		{#if !isEditing}
			<div class="view-mode">
				<div class="header-action">
					<span class="product-id">Product #{product.id}</span>
					<button class="btn btn-primary" onclick={startEditing}>✏️ Edit Product (PUT)</button>
				</div>

				<h1 class="title">{product.title}</h1>
				<div class="price">${product.price.toFixed(2)}</div>

				<div class="section">
					<h3>Category</h3>
					<span class="category-tag">{product.category}</span>
				</div>

				<div class="section">
					<h3>Description</h3>
					<p class="description">{product.description}</p>
				</div>

				<div class="api-debug-box">
					<span class="debug-title">API Source</span>
					<code>GET /api/products/{product.id}</code>
				</div>
			</div>
		{:else}
			<div class="edit-mode">
				<h2>Edit Product (PUT /api/products/{product.id})</h2>

				{#if updateError}
					<div class="alert alert-error">{updateError}</div>
				{/if}
				{#if updateSuccess}
					<div class="alert alert-success">{updateSuccess}</div>
				{/if}

				<form onsubmit={handleUpdate}>
					<div class="form-group">
						<label for="title">Title *</label>
						<input id="title" type="text" bind:value={editTitle} required />
					</div>

					<div class="form-row">
						<div class="form-group">
							<label for="price">Price ($) *</label>
							<input
								id="price"
								type="number"
								step="0.01"
								min="0"
								bind:value={editPrice}
								required
							/>
						</div>

						<div class="form-group">
							<label for="category">Category *</label>
							<input id="category" type="text" bind:value={editCategory} required />
						</div>
					</div>

					<div class="form-group">
						<label for="image">Image URL</label>
						<input id="image" type="url" bind:value={editImage} />
					</div>

					<div class="form-group">
						<label for="desc">Description *</label>
						<textarea id="desc" rows="4" bind:value={editDescription} required></textarea>
					</div>

					<div class="form-actions">
						<button type="submit" class="btn btn-primary" disabled={isUpdating}>
							{isUpdating ? 'Saving...' : 'Save Changes (PUT)'}
						</button>
						<button
							type="button"
							class="btn btn-secondary"
							onclick={cancelEditing}
							disabled={isUpdating}
						>
							Cancel
						</button>
					</div>
				</form>
			</div>
		{/if}
	</div>
</div>

<style>
	.breadcrumb {
		margin-bottom: 1.5rem;
	}

	.breadcrumb a {
		color: #64748b;
		text-decoration: none;
		font-weight: 600;
		font-size: 0.9rem;
		transition: color 0.15s;
	}

	.breadcrumb a:hover {
		color: #ff3e00;
	}

	.detail-container {
		display: grid;
		grid-template-columns: minmax(300px, 460px) 1fr;
		gap: 2.5rem;
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		padding: 2rem;
		box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
	}

	@media (max-width: 768px) {
		.detail-container {
			grid-template-columns: 1fr;
			padding: 1.25rem;
			gap: 1.5rem;
		}
	}

	.product-visual {
		position: relative;
		border-radius: 12px;
		overflow: hidden;
		background: #f8fafc;
		aspect-ratio: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 1px solid #e2e8f0;
	}

	.product-visual img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.badge-overlay {
		position: absolute;
		top: 1rem;
		left: 1rem;
		background: rgba(15, 23, 42, 0.85);
		color: #ffffff;
		padding: 0.35rem 0.75rem;
		border-radius: 9999px;
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		backdrop-filter: blur(4px);
	}

	.product-info-panel {
		display: flex;
		flex-direction: column;
	}

	.header-action {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}

	.product-id {
		font-size: 0.85rem;
		font-weight: 600;
		color: #94a3b8;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.title {
		font-size: 1.75rem;
		font-weight: 800;
		color: #0f172a;
		line-height: 1.3;
		margin: 0 0 1rem 0;
	}

	.price {
		font-size: 2rem;
		font-weight: 800;
		color: #ff3e00;
		margin-bottom: 1.5rem;
	}

	.section {
		margin-bottom: 1.5rem;
	}

	.section h3 {
		font-size: 0.85rem;
		font-weight: 700;
		text-transform: uppercase;
		color: #64748b;
		letter-spacing: 0.05em;
		margin: 0 0 0.5rem 0;
	}

	.category-tag {
		display: inline-block;
		background: #f1f5f9;
		color: #334155;
		padding: 0.35rem 0.75rem;
		border-radius: 6px;
		font-weight: 600;
		font-size: 0.85rem;
	}

	.description {
		color: #334155;
		line-height: 1.7;
		font-size: 1rem;
		margin: 0;
	}

	.api-debug-box {
		margin-top: auto;
		padding: 0.75rem 1rem;
		background: #f8fafc;
		border: 1px dashed #cbd5e1;
		border-radius: 8px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 0.85rem;
	}

	.debug-title {
		color: #64748b;
		font-weight: 600;
	}

	.api-debug-box code {
		color: #0284c7;
		font-family: monospace;
		font-weight: 600;
	}

	.edit-mode h2 {
		margin-top: 0;
		margin-bottom: 1.25rem;
		font-size: 1.4rem;
		color: #0f172a;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		margin-bottom: 1rem;
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	.form-group label {
		font-size: 0.85rem;
		font-weight: 600;
		color: #475569;
	}

	.form-group input,
	.form-group textarea {
		padding: 0.65rem 0.85rem;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		font-family: inherit;
		font-size: 0.95rem;
		outline: none;
	}

	.form-group input:focus,
	.form-group textarea:focus {
		border-color: #ff3e00;
		box-shadow: 0 0 0 3px rgba(255, 62, 0, 0.1);
	}

	.form-actions {
		display: flex;
		gap: 0.75rem;
		margin-top: 1.5rem;
	}

	.btn {
		cursor: pointer;
		border: none;
		border-radius: 8px;
		padding: 0.65rem 1.25rem;
		font-weight: 600;
		font-size: 0.9rem;
		transition: all 0.15s ease;
	}

	.btn-primary {
		background: #ff3e00;
		color: #ffffff;
	}

	.btn-primary:hover:not(:disabled) {
		background: #e03700;
	}

	.btn-secondary {
		background: #e2e8f0;
		color: #334155;
	}

	.btn-secondary:hover:not(:disabled) {
		background: #cbd5e1;
	}

	.btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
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
</style>

<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>SvelteKit Store (Mock API Demo)</title>
</svelte:head>

<div class="app-container">
	<header class="navbar">
		<div class="nav-content">
			<a href="/" class="brand">
				<span class="logo-icon">🛍️</span>
				<span class="brand-name">SvelteKit Store</span>
			</a>
			<div class="status-badge">
				<span class="dot"></span>
				<span>Connected to: <code>/api/products</code></span>
			</div>
		</div>
	</header>

	<main class="main-content">
		{@render children()}
	</main>
</div>

<style>
	:global(:root) {
		--primary: #ff3e00;
		--primary-hover: #e03700;
		--bg: #f8fafc;
		--surface: #ffffff;
		--text: #0f172a;
		--text-muted: #64748b;
		--border: #e2e8f0;
		--danger: #ef4444;
		--success: #10b981;
		--radius: 12px;
	}

	:global(body) {
		margin: 0;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell,
			sans-serif;
		background: var(--bg);
		color: var(--text);
		-webkit-font-smoothing: antialiased;
	}

	:global(*, *::before, *::after) {
		box-sizing: border-box;
	}

	.app-container {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.navbar {
		background: var(--surface);
		border-bottom: 1px solid var(--border);
		position: sticky;
		top: 0;
		z-index: 50;
	}

	.nav-content {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0.9rem 1.5rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		text-decoration: none;
		color: var(--text);
		font-weight: 700;
		font-size: 1.25rem;
	}

	.status-badge {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.85rem;
		color: var(--text-muted);
		background: #f1f5f9;
		padding: 0.35rem 0.75rem;
		border-radius: 9999px;
	}

	.status-badge code {
		font-family: monospace;
		color: #0284c7;
		font-weight: 600;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--success);
		display: inline-block;
	}

	.main-content {
		max-width: 1200px;
		margin: 0 auto;
		width: 100%;
		padding: 2rem 1.5rem;
		flex: 1;
	}
</style>

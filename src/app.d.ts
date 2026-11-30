// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

declare module '$env/static/public' {
	export const PUBLIC_API_BASE_URL: string;
}

declare module '$app/env/public' {
	export const PUBLIC_API_BASE_URL: string;
}

export {};

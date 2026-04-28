<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import BottomNav from '$lib/components/BottomNav.svelte';

	let { children } = $props();

	const links = [
		{ href: '/', label: 'Inicio' },
		{ href: '/stock', label: 'Stock' },
		{ href: '/stock/cargar', label: 'Cargar stock' },
		{ href: '/diseno', label: 'Diseño' },
		{ href: '/pedidos', label: 'Pedidos' }
	] as const;

	function isActive(href: string) {
		return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
	}
</script>

<div class="min-h-screen pb-24 md:pb-0">
	<header class="border-b border-stone-200 bg-white/90 backdrop-blur">
		<div
			class="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8"
		>
			<a href={resolve('/')} class="min-w-0">
				<p class="text-xs font-bold tracking-[0.18em] text-emerald-700 uppercase">Cami Polímeros</p>
				<h1 class="truncate text-lg font-black text-stone-950 sm:text-xl">Stock y corte</h1>
			</a>

			<nav class="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
				{#each links as link (link.href)}
					<a
						href={resolve(link.href)}
						class={[
							'rounded-md px-3 py-2 text-sm font-semibold transition',
							isActive(link.href)
								? 'bg-emerald-900 text-white'
								: 'text-stone-600 hover:bg-stone-100 hover:text-stone-950'
						]}
					>
						{link.label}
					</a>
				{/each}
			</nav>
		</div>
	</header>

	<main class="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">{@render children()}</main>
	<BottomNav />
</div>

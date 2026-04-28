<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const links = [
		{ href: '/', label: 'Inicio', icon: 'H' },
		{ href: '/stock', label: 'Stock', icon: 'S' },
		{ href: '/diseno', label: 'Diseño', icon: 'D' },
		{ href: '/pedidos', label: 'Pedidos', icon: 'P' }
	] as const;

	function isActive(href: string) {
		return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
	}
</script>

<nav
	class="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 px-2 py-2 shadow-[0_-8px_24px_rgba(20,33,26,0.08)] backdrop-blur md:hidden"
	aria-label="Navegación principal"
>
	<div class="grid grid-cols-4 gap-1">
		{#each links as link (link.href)}
			<a
				href={resolve(link.href)}
				class={[
					'flex min-h-14 flex-col items-center justify-center rounded-md text-xs font-semibold transition',
					isActive(link.href)
						? 'bg-emerald-900 text-white'
						: 'text-stone-600 hover:bg-stone-100 hover:text-stone-950'
				]}
			>
				<span class="text-base leading-none" aria-hidden="true">{link.icon}</span>
				<span>{link.label}</span>
			</a>
		{/each}
	</div>
</nav>

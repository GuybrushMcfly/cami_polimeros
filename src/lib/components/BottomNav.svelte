<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Boxes, ClipboardList, Home, PenTool } from 'lucide-svelte';

	const links = [
		{ href: '/', label: 'Inicio', icon: Home },
		{ href: '/stock', label: 'Stock', icon: Boxes },
		{ href: '/diseno', label: 'Diseño', icon: PenTool },
		{ href: '/pedidos', label: 'Pedidos', icon: ClipboardList }
	] as const;

	function isActive(href: string) {
		return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
	}
</script>

<nav
	class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white px-2 py-2 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] md:hidden"
	aria-label="Navegación principal"
>
	<div class="grid grid-cols-4 gap-1">
		{#each links as link (link.href)}
			{@const Icon = link.icon}
			<a
				href={resolve(link.href)}
				class={[
					'flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-black uppercase tracking-wide transition',
					isActive(link.href)
						? 'bg-slate-950 text-white'
						: 'text-slate-500 hover:bg-slate-50 hover:text-emerald-900'
				]}
			>
				<Icon size={18} />
				<span>{link.label}</span>
			</a>
		{/each}
	</div>
</nav>

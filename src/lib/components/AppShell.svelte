<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import BottomNav from '$lib/components/BottomNav.svelte';
	import {
		Bell,
		Boxes,
		ClipboardList,
		Factory,
		FilePlus2,
		Home,
		LogOut,
		PenTool,
		Settings
	} from 'lucide-svelte';

	let { children } = $props();

	const links = [
		{ href: '/', label: 'Inicio', icon: Home },
		{ href: '/stock', label: 'Stock', icon: Boxes },
		{ href: '/stock/cargar', label: 'Cargar stock', icon: FilePlus2 },
		{ href: '/diseno', label: 'Diseño', icon: PenTool },
		{ href: '/pedidos', label: 'Pedidos', icon: ClipboardList }
	] as const;

	function isActive(href: string) {
		return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
	}
</script>

<div class="min-h-screen bg-[#f7f9fb] pb-20 md:grid md:grid-cols-[260px_minmax(0,1fr)] md:pb-0">
	<aside class="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col bg-slate-950 text-white md:flex">
		<a href={resolve('/')} class="flex items-center gap-3 px-5 py-6">
			<span class="flex h-9 w-9 items-center justify-center bg-emerald-500 text-slate-950">
				<Factory size={22} strokeWidth={2.4} />
			</span>
			<span>
				<span class="block text-xl font-black tracking-tighter uppercase">Factory OS</span>
				<span class="block text-[10px] font-bold tracking-[0.18em] text-slate-500 uppercase">
					Cami Polímeros
				</span>
			</span>
		</a>

		<nav class="flex-1 space-y-1 px-3" aria-label="Navegación principal">
			<p class="px-3 py-3 text-xs font-black tracking-[0.18em] text-slate-500 uppercase">
				Menú principal
			</p>
			{#each links as link (link.href)}
				{@const Icon = link.icon}
				<a
					href={resolve(link.href)}
					class={[
						'flex items-center gap-3 px-3 py-3 text-xs font-black tracking-[0.14em] uppercase transition',
						isActive(link.href)
							? 'border-l-4 border-emerald-400 bg-slate-800 text-white'
							: 'text-slate-400 hover:bg-slate-900 hover:text-emerald-300'
					]}
				>
					<Icon size={20} strokeWidth={2.2} />
					<span>{link.label}</span>
				</a>
			{/each}
		</nav>

		<div class="border-t border-slate-800 p-4">
			<div class="mb-4 flex items-center gap-3 px-2">
				<div
					class="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-sm font-black text-slate-950"
				>
					CP
				</div>
				<div class="min-w-0">
					<p class="truncate text-xs font-black uppercase">Operations Control</p>
					<p class="truncate text-[10px] text-slate-500 uppercase">Floor manager</p>
				</div>
			</div>
			<a
				class="flex items-center gap-3 px-2 py-2 text-xs font-black tracking-[0.14em] text-slate-400 uppercase hover:text-emerald-300"
				href={resolve('/')}
			>
				<Settings size={16} />
				Ajustes
			</a>
			<a
				class="flex items-center gap-3 px-2 py-2 text-xs font-black tracking-[0.14em] text-slate-400 uppercase hover:text-emerald-300"
				href={resolve('/')}
			>
				<LogOut size={16} />
				Cerrar sesión
			</a>
		</div>
	</aside>

	<div class="min-w-0 md:col-start-2">
		<header class="sticky top-0 z-30 border-b border-slate-200 bg-white">
			<div class="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6">
				<div class="min-w-0">
					<p class="text-xs font-black tracking-[0.16em] text-emerald-700 uppercase md:hidden">
						Cami Polímeros
					</p>
					<h1 class="truncate text-lg font-black tracking-tight text-slate-950 uppercase sm:text-xl">
						Inventory Dashboard
					</h1>
				</div>
				<div class="hidden items-center gap-3 sm:flex">
					<a class="app-button-secondary" href={resolve('/stock/cargar')}>Cargar stock</a>
					<a class="app-button-primary" href={resolve('/diseno')}>Diseñar trabajo</a>
					<button class="app-icon-button" type="button" aria-label="Notificaciones">
						<Bell size={20} />
					</button>
					<button class="app-icon-button" type="button" aria-label="Ajustes">
						<Settings size={20} />
					</button>
				</div>
			</div>
		</header>

		<main class="px-4 py-5 sm:px-6">{@render children()}</main>
	</div>
	<BottomNav />
</div>

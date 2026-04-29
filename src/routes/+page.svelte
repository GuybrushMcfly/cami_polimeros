<script lang="ts">
	import { resolve } from '$app/paths';
	import { materials } from '$lib/data/materials';
	import { formatArea } from '$lib/domain/area';
	import { getAvailableStock } from '$lib/domain/stock-selection';
	import { cutOrdersStore } from '$lib/stores/cut-orders';
	import { stockStore } from '$lib/stores/stock';
	import { Activity, AlertTriangle, ArrowUpRight, CheckCircle2 } from 'lucide-svelte';

	const availableStock = $derived(getAvailableStock($stockStore));
	const pendingOrders = $derived($cutOrdersStore.filter((order) => order.status === 'pendiente'));
	const finishedOrders = $derived($cutOrdersStore.filter((order) => order.status === 'finalizado'));
	const totalArea = $derived(availableStock.reduce((total, piece) => total + piece.areaCm2, 0));
	const remnantCount = $derived(availableStock.filter((piece) => piece.kind === 'remanente').length);

	function stockAreaFor(materialId: string) {
		return availableStock
			.filter((piece) => piece.materialId === materialId)
			.reduce((total, piece) => total + piece.areaCm2, 0);
	}
</script>

<section class="grid gap-5">
	<div class="grid gap-4 md:grid-cols-4">
		<div class="app-card">
			<p class="app-kicker">Piezas disponibles</p>
			<div class="mt-2 flex items-end justify-between gap-3">
				<p class="text-3xl font-black text-slate-950">{availableStock.length}</p>
				<span class="flex items-center gap-1 font-mono text-xs text-emerald-700">
					<ArrowUpRight size={15} /> demo
				</span>
			</div>
		</div>
		<div class="app-card">
			<p class="app-kicker">Área disponible</p>
			<p class="mt-2 text-3xl font-black text-slate-950">{formatArea(totalArea)}</p>
		</div>
		<div class="app-card">
			<p class="app-kicker">Pedidos pendientes</p>
			<p class="mt-2 text-3xl font-black text-slate-950">{pendingOrders.length}</p>
		</div>
		<div class="app-card">
			<p class="app-kicker">Remanentes</p>
			<p class="mt-2 text-3xl font-black text-slate-950">{remnantCount}</p>
		</div>
	</div>

	<div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
		<div class="app-panel p-5">
			<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
				<div>
					<p class="app-kicker">Floor plan occupation</p>
					<h2 class="mt-1 text-xl font-black text-slate-950 uppercase">Stock por material</h2>
				</div>
				<span class="font-mono text-sm font-bold text-emerald-700">84% capacidad</span>
			</div>

			<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
				{#each materials as material (material.id)}
					<a
						href={resolve(`/stock?material=${material.id}`)}
						class="border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-800 hover:bg-white"
					>
						<p class="text-xs font-black tracking-[0.12em] text-slate-500 uppercase">
							{material.name}
						</p>
						<p class="mt-3 text-2xl font-black text-emerald-900">
							{formatArea(stockAreaFor(material.id))}
						</p>
						<p class="mt-1 text-sm text-slate-500">stock bueno disponible</p>
					</a>
				{/each}
			</div>

			<div class="mt-5 grid h-52 grid-cols-6 grid-rows-3 gap-2 border border-dashed border-slate-300 bg-slate-100 p-4">
				<div class="col-span-2 row-span-2 flex items-center justify-center border border-emerald-900/30 bg-emerald-900/10 text-[10px] font-black tracking-widest text-emerald-950 uppercase">
					Storage A
				</div>
				<div class="col-span-3 flex items-center justify-center border border-slate-300 bg-white text-[10px] font-black tracking-widest text-slate-500 uppercase">
					Linea corte 1
				</div>
				<div class="row-span-2 flex items-center justify-center border border-amber-900/30 bg-amber-100 text-[10px] font-black tracking-widest text-amber-900 uppercase">
					Carga
				</div>
				<div class="col-span-3 flex items-center justify-center border border-slate-300 bg-white text-[10px] font-black tracking-widest text-slate-500 uppercase">
					Linea corte 2
				</div>
				<div class="col-span-3 flex items-center justify-center border border-emerald-900/30 bg-emerald-900/10 text-[10px] font-black tracking-widest text-emerald-950 uppercase">
					Storage B
				</div>
				<div class="col-span-2 flex items-center justify-center border border-slate-300 bg-white text-[10px] font-black tracking-widest text-slate-500 uppercase">
					QC Zone
				</div>
			</div>
		</div>

		<aside class="grid gap-4">
			<div class="app-card">
				<div class="mb-3 flex items-center gap-2">
					<span class="h-2 w-2 rounded-full bg-emerald-500"></span>
					<h3 class="app-kicker">Cutting machine 01</h3>
				</div>
				<p class="text-3xl font-black text-slate-950">74%</p>
				<div class="mt-3 h-1.5 bg-slate-100">
					<div class="h-full bg-emerald-900" style="width: 74%"></div>
				</div>
				<p class="mt-3 text-sm font-medium text-slate-500">Trabajo demo en preparacion</p>
			</div>

			<div class="bg-emerald-900 p-5 text-white">
				<h3 class="mb-3 text-xs font-black tracking-[0.14em] text-emerald-200 uppercase">
					Pending alerts
				</h3>
				<div class="grid gap-3 text-sm">
					<p class="flex gap-2">
						<AlertTriangle class="mt-0.5 shrink-0 text-amber-300" size={17} />
						<span>Revisar disponibilidad antes de generar pedidos nuevos.</span>
					</p>
					<p class="flex gap-2">
						<CheckCircle2 class="mt-0.5 shrink-0 text-emerald-300" size={17} />
						<span>{finishedOrders.length} cortes finalizados en la demo.</span>
					</p>
					<p class="flex gap-2">
						<Activity class="mt-0.5 shrink-0 text-emerald-300" size={17} />
						<span>{pendingOrders.length} pedidos pendientes de corte.</span>
					</p>
				</div>
			</div>
		</aside>
	</div>
</section>

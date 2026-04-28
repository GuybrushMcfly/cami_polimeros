<script lang="ts">
	import { resolve } from '$app/paths';
	import { materials } from '$lib/data/materials';
	import { formatArea } from '$lib/domain/area';
	import { getAvailableStock } from '$lib/domain/stock-selection';
	import { cutOrdersStore } from '$lib/stores/cut-orders';
	import { stockStore } from '$lib/stores/stock';

	const availableStock = $derived(getAvailableStock($stockStore));
	const pendingOrders = $derived($cutOrdersStore.filter((order) => order.status === 'pendiente'));
	const finishedOrders = $derived($cutOrdersStore.filter((order) => order.status === 'finalizado'));

	function stockAreaFor(materialId: string) {
		return availableStock
			.filter((piece) => piece.materialId === materialId)
			.reduce((total, piece) => total + piece.areaCm2, 0);
	}
</script>

<section class="grid gap-5">
	<div class="rounded-md bg-emerald-950 px-5 py-6 text-white shadow-sm">
		<p class="text-sm font-bold tracking-[0.18em] text-emerald-200 uppercase">
			Prototipo operativo
		</p>
		<div class="mt-3 grid gap-3 lg:grid-cols-[1fr_auto] lg:items-end">
			<div>
				<h2 class="max-w-3xl text-3xl font-black sm:text-4xl">Gestión de stock y cortes</h2>
				<p class="mt-3 max-w-2xl text-base text-emerald-50">
					Carga planchas, busca la mejor pieza disponible para un trabajo y registra los remanentes
					del corte.
				</p>
			</div>
			<div class="flex flex-wrap gap-2">
				<a
					class="rounded-md bg-white px-4 py-3 text-sm font-black text-emerald-950"
					href={resolve('/diseno')}
				>
					Diseñar trabajo
				</a>
				<a
					class="rounded-md bg-emerald-700 px-4 py-3 text-sm font-black text-white"
					href={resolve('/stock/cargar')}
				>
					Cargar stock
				</a>
			</div>
		</div>
	</div>

	<div class="grid gap-4 md:grid-cols-3">
		<div class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
			<p class="text-sm font-bold text-stone-500">Piezas disponibles</p>
			<p class="mt-2 text-3xl font-black text-stone-950">{availableStock.length}</p>
		</div>
		<div class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
			<p class="text-sm font-bold text-stone-500">Pedidos pendientes</p>
			<p class="mt-2 text-3xl font-black text-stone-950">{pendingOrders.length}</p>
		</div>
		<div class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
			<p class="text-sm font-bold text-stone-500">Cortes finalizados</p>
			<p class="mt-2 text-3xl font-black text-stone-950">{finishedOrders.length}</p>
		</div>
	</div>

	<div class="grid gap-4 lg:grid-cols-4">
		{#each materials as material (material.id)}
			<a
				href={resolve(`/stock?material=${material.id}`)}
				class="rounded-md border border-stone-200 bg-white p-4 shadow-sm hover:border-emerald-700"
			>
				<p class="text-sm font-black text-stone-950">{material.name}</p>
				<p class="mt-2 text-2xl font-black text-emerald-800">
					{formatArea(stockAreaFor(material.id))}
				</p>
				<p class="mt-1 text-sm text-stone-600">stock bueno disponible</p>
			</a>
		{/each}
	</div>
</section>

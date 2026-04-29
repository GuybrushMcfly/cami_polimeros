<script lang="ts">
	import { resolve } from '$app/paths';
	import { getMaterialName } from '$lib/data/materials';
	import { formatDate } from '$lib/domain/area';
	import { cutOrdersStore } from '$lib/stores/cut-orders';
	import { stockStore } from '$lib/stores/stock';
	import { Plus } from 'lucide-svelte';

	const pendingOrders = $derived($cutOrdersStore.filter((order) => order.status === 'pendiente'));
	const finishedOrders = $derived($cutOrdersStore.filter((order) => order.status === 'finalizado'));

	function stockLabel(stockPieceId: string) {
		const piece = $stockStore.find((item) => item.id === stockPieceId);
		return piece ? `${piece.kind} ${piece.lengthMm} x ${piece.widthMm} mm` : 'Pieza no encontrada';
	}
</script>

<section class="grid gap-5">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<p class="app-kicker">Cortador</p>
			<h2 class="app-title">Pedidos de corte</h2>
		</div>
		<a href={resolve('/diseno')} class="app-button-primary">
			<Plus size={18} />
			Nuevo trabajo
		</a>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<div class="app-panel overflow-hidden">
			<div class="border-b border-slate-200 bg-slate-50 px-4 py-3">
				<h3 class="text-lg font-black text-slate-950 uppercase">Pendientes</h3>
			</div>
			<div class="grid divide-y divide-slate-200">
				{#each pendingOrders as order (order.id)}
					<a href={resolve(`/pedidos/${order.id}`)} class="block p-4 transition hover:bg-slate-50">
						<div class="flex items-start justify-between gap-3">
							<div>
								<p class="text-lg font-black text-slate-950">{order.jobName}</p>
								<p class="text-sm text-slate-500">
									{getMaterialName(order.materialId)} / {stockLabel(order.stockPieceId)}
								</p>
							</div>
							<span class="app-badge border-amber-200 bg-amber-50 text-amber-700">Pendiente</span>
						</div>
						<p class="mt-3 text-sm text-slate-500">
							{order.requiredPieces.length} tipos de pieza / creado {formatDate(order.createdAt)}
						</p>
					</a>
				{:else}
					<p class="p-4 text-sm text-slate-500">No hay pedidos pendientes.</p>
				{/each}
			</div>
		</div>

		<div class="app-panel overflow-hidden">
			<div class="border-b border-slate-200 bg-slate-50 px-4 py-3">
				<h3 class="text-lg font-black text-slate-950 uppercase">Finalizados</h3>
			</div>
			<div class="grid divide-y divide-slate-200">
				{#each finishedOrders as order (order.id)}
					<a href={resolve(`/pedidos/${order.id}`)} class="block p-4 transition hover:bg-slate-50">
						<div class="flex items-start justify-between gap-3">
							<div>
								<p class="text-lg font-black text-slate-950">{order.jobName}</p>
								<p class="text-sm text-slate-500">
									{getMaterialName(order.materialId)} / {stockLabel(order.stockPieceId)}
								</p>
							</div>
							<span class="app-badge border-emerald-200 bg-emerald-50 text-emerald-700">
								Finalizado
							</span>
						</div>
						<p class="mt-3 text-sm text-slate-500">
							finalizado {order.finishedAt ? formatDate(order.finishedAt) : ''}
						</p>
					</a>
				{:else}
					<p class="p-4 text-sm text-slate-500">Todavía no hay cortes finalizados.</p>
				{/each}
			</div>
		</div>
	</div>
</section>

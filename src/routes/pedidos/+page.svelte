<script lang="ts">
	import { resolve } from '$app/paths';
	import { getMaterialName } from '$lib/data/materials';
	import { formatDate } from '$lib/domain/area';
	import { cutOrdersStore } from '$lib/stores/cut-orders';
	import { stockStore } from '$lib/stores/stock';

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
			<p class="text-sm font-bold tracking-wide text-emerald-700 uppercase">Cortador</p>
			<h2 class="text-3xl font-black text-stone-950">Pedidos de corte</h2>
		</div>
		<a
			href={resolve('/diseno')}
			class="rounded-md bg-emerald-900 px-4 py-3 text-sm font-black text-white"
		>
			Nuevo trabajo
		</a>
	</div>

	<div class="grid gap-6 lg:grid-cols-2">
		<div class="grid gap-3">
			<h3 class="text-xl font-black text-stone-950">Pendientes</h3>
			{#each pendingOrders as order (order.id)}
				<a
					href={resolve(`/pedidos/${order.id}`)}
					class="rounded-md border border-stone-200 bg-white p-4 shadow-sm hover:border-emerald-700"
				>
					<div class="flex items-start justify-between gap-3">
						<div>
							<p class="text-lg font-black text-stone-950">{order.jobName}</p>
							<p class="text-sm text-stone-600">
								{getMaterialName(order.materialId)} · {stockLabel(order.stockPieceId)}
							</p>
						</div>
						<span class="rounded bg-amber-100 px-2 py-1 text-xs font-black text-amber-800 uppercase"
							>Pendiente</span
						>
					</div>
					<p class="mt-3 text-sm text-stone-600">
						{order.requiredPieces.length} tipos de pieza · creado {formatDate(order.createdAt)}
					</p>
				</a>
			{:else}
				<p class="rounded-md border border-stone-200 bg-white p-4 text-stone-600">
					No hay pedidos pendientes.
				</p>
			{/each}
		</div>

		<div class="grid gap-3">
			<h3 class="text-xl font-black text-stone-950">Finalizados</h3>
			{#each finishedOrders as order (order.id)}
				<a
					href={resolve(`/pedidos/${order.id}`)}
					class="rounded-md border border-stone-200 bg-white p-4 shadow-sm hover:border-stone-400"
				>
					<div class="flex items-start justify-between gap-3">
						<div>
							<p class="text-lg font-black text-stone-950">{order.jobName}</p>
							<p class="text-sm text-stone-600">
								{getMaterialName(order.materialId)} · {stockLabel(order.stockPieceId)}
							</p>
						</div>
						<span
							class="rounded bg-emerald-100 px-2 py-1 text-xs font-black text-emerald-800 uppercase"
							>Finalizado</span
						>
					</div>
					<p class="mt-3 text-sm text-stone-600">
						finalizado {order.finishedAt ? formatDate(order.finishedAt) : ''}
					</p>
				</a>
			{:else}
				<p class="rounded-md border border-stone-200 bg-white p-4 text-stone-600">
					Todavía no hay cortes finalizados.
				</p>
			{/each}
		</div>
	</div>
</section>

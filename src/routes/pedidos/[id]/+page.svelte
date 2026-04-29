<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CutPreview from '$lib/components/CutPreview.svelte';
	import RemnantEditor from '$lib/components/RemnantEditor.svelte';
	import { getMaterialName } from '$lib/data/materials';
	import { formatArea, formatDate, formatMeasure } from '$lib/domain/area';
	import { cutOrdersStore } from '$lib/stores/cut-orders';
	import { stockStore } from '$lib/stores/stock';
	import type { SuggestedRemnant } from '$lib/types';

	let { data } = $props<{ data: { id: string } }>();

	const order = $derived($cutOrdersStore.find((item) => item.id === data.id));
	const stockPiece = $derived(
		order ? $stockStore.find((piece) => piece.id === order.stockPieceId) : undefined
	);
	let remnants = $state<SuggestedRemnant[]>([]);
	let loadedOrderId = $state('');

	$effect(() => {
		if (order && loadedOrderId !== order.id) {
			loadedOrderId = order.id;
			remnants = structuredClone(order.finalRemnants ?? order.simulation.suggestedRemnants);
		}
	});

	function finishOrder() {
		if (!order) return;

		cutOrdersStore.finishOrder(order.id, remnants);
		stockStore.completeCut(order.stockPieceId, order.id, remnants);
		goto(resolve('/pedidos'));
	}
</script>

{#if !order}
	<section class="rounded-md border border-stone-200 bg-white p-5 shadow-sm">
		<h2 class="text-2xl font-black text-stone-950">Pedido no encontrado</h2>
		<a
			class="mt-4 inline-block rounded-md bg-emerald-900 px-4 py-3 text-sm font-black text-white"
			href={resolve('/pedidos')}
		>
			Volver a pedidos
		</a>
	</section>
{:else if !stockPiece}
	<section class="rounded-md border border-stone-200 bg-white p-5 shadow-sm">
		<h2 class="text-2xl font-black text-stone-950">La pieza original ya no está disponible</h2>
		<p class="mt-2 text-stone-600">
			El pedido existe, pero no se encontró la pieza de stock asociada.
		</p>
	</section>
{:else}
	<section class="grid gap-5">
		<div class="flex flex-wrap items-end justify-between gap-3">
			<div>
				<p class="text-sm font-bold tracking-wide text-emerald-700 uppercase">Detalle de corte</p>
				<h2 class="text-3xl font-black text-stone-950">{order.jobName}</h2>
				<p class="mt-1 text-stone-600">
					{getMaterialName(order.materialId)} · creado {formatDate(order.createdAt)}
				</p>
			</div>
			<span
				class={[
					'rounded px-3 py-2 text-sm font-black uppercase',
					order.status === 'pendiente'
						? 'bg-amber-100 text-amber-800'
						: 'bg-emerald-100 text-emerald-800'
				]}
			>
				{order.status}
			</span>
		</div>

		<div class="grid gap-5 xl:grid-cols-[1fr_420px]">
			<div class="grid gap-5">
				<CutPreview {stockPiece} simulation={order.simulation} />

				<div class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
					<h3 class="text-lg font-black text-stone-950">Piezas solicitadas</h3>
					<div class="mt-3 grid gap-2">
						{#each order.requiredPieces as piece (piece.id)}
							<div
								class="flex flex-wrap justify-between gap-2 rounded border border-stone-200 bg-stone-50 p-3 text-sm"
							>
								<span class="font-bold text-stone-950">{piece.label}</span>
								<span class="text-stone-600">
									{formatMeasure(piece.lengthMm, piece.widthMm)} · cantidad {piece.quantity}
								</span>
							</div>
						{/each}
					</div>
				</div>
			</div>

			<div class="grid gap-5">
				<div class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
					<p class="text-sm font-bold text-stone-500">Pieza a usar</p>
					<h3 class="mt-1 text-xl font-black text-stone-950">
						{stockPiece.kind} · {formatMeasure(stockPiece.lengthMm, stockPiece.widthMm)}
					</h3>
					<p class="mt-2 text-sm text-stone-600">
						Área total {formatArea(stockPiece.areaCm2)}
					</p>
				</div>

				<RemnantEditor {remnants} onChange={(next) => (remnants = next)} />

				{#if order.status === 'pendiente'}
					<button
						type="button"
						class="min-h-12 rounded-md bg-emerald-900 px-5 text-sm font-black text-white hover:bg-emerald-800"
						onclick={finishOrder}
					>
						Finalizar corte
					</button>
				{:else}
					<p
						class="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800"
					>
						Este pedido ya fue finalizado.
					</p>
				{/if}
			</div>
		</div>
	</section>
{/if}

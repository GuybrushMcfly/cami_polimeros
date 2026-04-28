<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CutPreview from '$lib/components/CutPreview.svelte';
	import MaterialSelect from '$lib/components/MaterialSelect.svelte';
	import { formatArea, formatMeasure } from '$lib/domain/area';
	import { makeId } from '$lib/domain/ids';
	import { findStockSuggestions } from '$lib/domain/stock-selection';
	import { cutOrdersStore } from '$lib/stores/cut-orders';
	import { stockStore } from '$lib/stores/stock';
	import type { CutOrder, CutSimulation, MaterialId, RequiredPiece } from '$lib/types';

	let jobName = $state('Trabajo demo');
	let materialId = $state<MaterialId>('material-1');
	let selectedStockPieceId = $state('');
	let pieces = $state<RequiredPiece[]>([
		{ id: 'req-demo-1', label: 'Pieza A', lengthMm: 320, widthMm: 240, quantity: 2 },
		{ id: 'req-demo-2', label: 'Pieza B', lengthMm: 450, widthMm: 180, quantity: 1 }
	]);
	let created = $state(false);
	let editedSimulation = $state<CutSimulation | null>(null);
	let loadedSimulationKey = $state('');

	const suggestions = $derived(findStockSuggestions($stockStore, materialId, pieces));
	const selectedSuggestion = $derived(
		suggestions.find((suggestion) => suggestion.stockPiece.id === selectedStockPieceId) ??
			suggestions[0]
	);

	$effect(() => {
		if (
			suggestions.length > 0 &&
			!suggestions.some((suggestion) => suggestion.stockPiece.id === selectedStockPieceId)
		) {
			selectedStockPieceId = suggestions[0].stockPiece.id;
		}
	});

	$effect(() => {
		if (!selectedSuggestion) {
			editedSimulation = null;
			loadedSimulationKey = '';
			return;
		}

		const key = `${selectedSuggestion.stockPiece.id}-${pieces.map((piece) => `${piece.id}:${piece.lengthMm}:${piece.widthMm}:${piece.quantity}`).join('|')}`;

		if (loadedSimulationKey !== key) {
			loadedSimulationKey = key;
			editedSimulation = structuredClone(selectedSuggestion.simulation);
		}
	});

	function addPiece() {
		pieces = [
			...pieces,
			{
				id: makeId('req'),
				label: `Pieza ${pieces.length + 1}`,
				lengthMm: 300,
				widthMm: 200,
				quantity: 1
			}
		];
	}

	function removePiece(id: string) {
		pieces = pieces.filter((piece) => piece.id !== id);
	}

	function updatePiece(id: string, patch: Partial<RequiredPiece>) {
		pieces = pieces.map((piece) => (piece.id === id ? { ...piece, ...patch } : piece));
	}

	function createOrder() {
		if (!selectedSuggestion || !editedSimulation) return;

		const order: CutOrder = {
			id: makeId('order'),
			jobName: jobName.trim() || 'Trabajo sin nombre',
			materialId,
			stockPieceId: selectedSuggestion.stockPiece.id,
			requiredPieces: pieces,
			simulation: editedSimulation,
			status: 'pendiente',
			createdAt: new Date().toISOString()
		};

		cutOrdersStore.addOrder(order);
		created = true;
		goto(resolve('/pedidos'));
	}
</script>

<section class="mx-auto grid max-w-6xl gap-4">
	<div class="flex items-end justify-between gap-6">
		<div>
			<p class="text-sm font-bold tracking-wide text-emerald-700 uppercase">Diseñador</p>
			<h2 class="text-3xl font-black text-stone-950">Diseñar trabajo</h2>
		</div>
		<button
			type="button"
			class="min-h-11 rounded-md bg-emerald-900 px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:bg-stone-300"
			disabled={!selectedSuggestion || !editedSimulation}
			onclick={createOrder}
		>
			Generar pedido
		</button>
	</div>

	<div
		class="grid grid-cols-[1fr_220px] gap-4 rounded-md border border-stone-200 bg-white p-4 shadow-sm"
	>
		<label class="grid gap-1 text-sm font-semibold text-stone-700">
			<span>Nombre del trabajo</span>
			<input
				bind:value={jobName}
				class="h-10 rounded-md border border-stone-300 px-3 text-sm text-stone-950"
			/>
		</label>
		<MaterialSelect bind:value={materialId} />
	</div>

	<div class="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-4">
		<div class="grid gap-4">
			<div class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
				<div class="mb-3 flex items-center justify-between gap-3">
					<h3 class="text-lg font-black text-stone-950">Piezas necesarias</h3>
					<button
						type="button"
						class="h-9 rounded-md bg-stone-900 px-3 text-sm font-bold text-white hover:bg-stone-700"
						onclick={addPiece}
					>
						Agregar
					</button>
				</div>

				<table class="w-full table-fixed border-collapse text-sm">
					<thead>
						<tr
							class="border-b border-stone-200 text-left text-xs font-black text-stone-500 uppercase"
						>
							<th class="py-2 pr-2">Nombre</th>
							<th class="w-28 px-2">Largo</th>
							<th class="w-28 px-2">Ancho</th>
							<th class="w-24 px-2">Cant.</th>
							<th class="w-24 pl-2"></th>
						</tr>
					</thead>
					<tbody>
						{#each pieces as piece (piece.id)}
							<tr class="border-b border-stone-100 last:border-0">
								<td class="py-2 pr-2">
									<input
										class="h-9 w-full rounded-md border border-stone-300 px-2 text-sm"
										value={piece.label}
										oninput={(event) => updatePiece(piece.id, { label: event.currentTarget.value })}
									/>
								</td>
								<td class="px-2 py-2">
									<input
										type="number"
										min="1"
										class="h-9 w-full rounded-md border border-stone-300 px-2 text-sm"
										value={piece.lengthMm}
										oninput={(event) =>
											updatePiece(piece.id, { lengthMm: Number(event.currentTarget.value) })}
									/>
								</td>
								<td class="px-2 py-2">
									<input
										type="number"
										min="1"
										class="h-9 w-full rounded-md border border-stone-300 px-2 text-sm"
										value={piece.widthMm}
										oninput={(event) =>
											updatePiece(piece.id, { widthMm: Number(event.currentTarget.value) })}
									/>
								</td>
								<td class="px-2 py-2">
									<input
										type="number"
										min="1"
										class="h-9 w-full rounded-md border border-stone-300 px-2 text-sm"
										value={piece.quantity}
										oninput={(event) =>
											updatePiece(piece.id, { quantity: Number(event.currentTarget.value) })}
									/>
								</td>
								<td class="py-2 pl-2">
									<button
										type="button"
										class="h-9 w-full rounded-md border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-100"
										onclick={() => removePiece(piece.id)}
									>
										Quitar
									</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			{#if selectedSuggestion}
				<CutPreview
					stockPiece={selectedSuggestion.stockPiece}
					simulation={editedSimulation ?? selectedSuggestion.simulation}
					maxHeight={330}
					editable
					onChange={(next) => (editedSimulation = next)}
				/>
			{/if}
		</div>

		<aside class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
			<p class="text-sm font-bold text-stone-500">Sugerencias</p>
			<h3 class="text-xl font-black text-stone-950">Mejor pieza disponible</h3>

			{#if created}
				<p class="mt-3 text-sm font-bold text-emerald-700">Pedido generado.</p>
			{/if}

			{#if suggestions.length === 0}
				<p class="mt-4 rounded-md bg-amber-50 p-4 text-sm font-semibold text-amber-900">
					No hay piezas disponibles donde entre este trabajo completo.
				</p>
			{:else}
				<div class="mt-4 grid gap-2">
					{#each suggestions.slice(0, 5) as suggestion (suggestion.stockPiece.id)}
						<label
							class={[
								'grid cursor-pointer gap-1 rounded-md border p-3 transition',
								selectedStockPieceId === suggestion.stockPiece.id
									? 'border-emerald-700 bg-emerald-50'
									: 'border-stone-200 hover:border-stone-400'
							]}
						>
							<input
								class="sr-only"
								type="radio"
								bind:group={selectedStockPieceId}
								value={suggestion.stockPiece.id}
							/>
							<span class="font-black text-stone-950">
								{suggestion.stockPiece.kind} · {formatMeasure(
									suggestion.stockPiece.lengthMm,
									suggestion.stockPiece.widthMm
								)}
							</span>
							<span class="text-sm text-stone-600">
								Desperdicio {formatArea(suggestion.simulation.wasteAreaCm2)}
							</span>
						</label>
					{/each}
				</div>
			{/if}
		</aside>
	</div>
</section>

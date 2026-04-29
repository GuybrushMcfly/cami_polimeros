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
	import { Plus, Scissors } from 'lucide-svelte';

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

<section class="grid gap-5">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<p class="app-kicker">Diseñador</p>
			<h2 class="app-title">Diseñar trabajo</h2>
		</div>
		<button
			type="button"
			class="app-button-primary"
			disabled={!selectedSuggestion || !editedSimulation}
			onclick={createOrder}
		>
			<Scissors size={18} />
			Generar pedido
		</button>
	</div>

	<div class="app-panel grid gap-4 p-4 lg:grid-cols-[1fr_260px]">
		<label class="app-label">
			<span>Nombre del trabajo</span>
			<input bind:value={jobName} class="app-input" />
		</label>
		<MaterialSelect bind:value={materialId} />
	</div>

	<div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
		<div class="grid gap-4">
			<div class="app-panel overflow-hidden">
				<div class="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
					<h3 class="text-lg font-black text-slate-950 uppercase">Piezas necesarias</h3>
					<button type="button" class="app-button-secondary" onclick={addPiece}>
						<Plus size={16} />
						Agregar
					</button>
				</div>

				<div class="overflow-x-auto">
					<table class="app-table min-w-[720px]">
						<thead>
							<tr>
								<th>Nombre</th>
								<th class="w-32">Largo</th>
								<th class="w-32">Ancho</th>
								<th class="w-28">Cant.</th>
								<th class="w-28"></th>
							</tr>
						</thead>
						<tbody>
							{#each pieces as piece (piece.id)}
								<tr>
									<td>
										<input
											class="app-input w-full"
											value={piece.label}
											oninput={(event) => updatePiece(piece.id, { label: event.currentTarget.value })}
										/>
									</td>
									<td>
										<input
											type="number"
											min="1"
											class="app-input w-full"
											value={piece.lengthMm}
											oninput={(event) =>
												updatePiece(piece.id, { lengthMm: Number(event.currentTarget.value) })}
										/>
									</td>
									<td>
										<input
											type="number"
											min="1"
											class="app-input w-full"
											value={piece.widthMm}
											oninput={(event) =>
												updatePiece(piece.id, { widthMm: Number(event.currentTarget.value) })}
										/>
									</td>
									<td>
										<input
											type="number"
											min="1"
											class="app-input w-full"
											value={piece.quantity}
											oninput={(event) =>
												updatePiece(piece.id, { quantity: Number(event.currentTarget.value) })}
										/>
									</td>
									<td>
										<button
											type="button"
											class="app-button-secondary min-h-9 w-full px-2 text-xs"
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

		<aside class="app-panel p-4">
			<p class="app-kicker">Sugerencias</p>
			<h3 class="mt-1 text-xl font-black text-slate-950 uppercase">Mejor pieza disponible</h3>

			{#if created}
				<p class="app-badge mt-3 border-emerald-200 bg-emerald-50 text-emerald-700">
					Pedido generado
				</p>
			{/if}

			{#if suggestions.length === 0}
				<p class="mt-4 border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-900">
					No hay piezas disponibles donde entre este trabajo completo.
				</p>
			{:else}
				<div class="mt-4 grid gap-2">
					{#each suggestions.slice(0, 5) as suggestion (suggestion.stockPiece.id)}
						<label
							class={[
								'grid cursor-pointer gap-1 border p-3 transition',
								selectedStockPieceId === suggestion.stockPiece.id
									? 'border-emerald-800 bg-emerald-50'
									: 'border-slate-200 bg-white hover:border-slate-400'
							]}
						>
							<input
								class="sr-only"
								type="radio"
								bind:group={selectedStockPieceId}
								value={suggestion.stockPiece.id}
							/>
							<span class="font-black text-slate-950">
								{suggestion.stockPiece.kind} / {formatMeasure(
									suggestion.stockPiece.lengthMm,
									suggestion.stockPiece.widthMm
								)}
							</span>
							<span class="text-sm text-slate-500">
								Desperdicio {formatArea(suggestion.simulation.wasteAreaCm2)}
							</span>
						</label>
					{/each}
				</div>
			{/if}
		</aside>
	</div>
</section>

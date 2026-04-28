<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { materials } from '$lib/data/materials';
	import { getAvailableStock } from '$lib/domain/stock-selection';
	import StockPieceCard from '$lib/components/StockPieceCard.svelte';
	import { stockStore } from '$lib/stores/stock';
	import type { MaterialId, StockPieceKind } from '$lib/types';

	let materialFilter = $state<MaterialId | 'todos'>(
		(page.url.searchParams.get('material') as MaterialId | null) ?? 'todos'
	);
	let kindFilter = $state<StockPieceKind | 'todos'>('todos');
	let minimumLengthMm = $state(0);
	let minimumWidthMm = $state(0);
	let allowRotation = $state(true);

	const filteredStock = $derived(
		getAvailableStock($stockStore)
			.filter(
				(piece) =>
					(materialFilter === 'todos' || piece.materialId === materialFilter) &&
					(kindFilter === 'todos' || piece.kind === kindFilter) &&
					matchesMinimumDimensions(piece.lengthMm, piece.widthMm)
			)
			.toSorted((a, b) => wasteFor(a.lengthMm, a.widthMm) - wasteFor(b.lengthMm, b.widthMm))
	);

	const hasDimensionSearch = $derived(minimumLengthMm > 0 || minimumWidthMm > 0);

	function matchesMinimumDimensions(lengthMm: number, widthMm: number) {
		const neededLength = Math.max(0, minimumLengthMm);
		const neededWidth = Math.max(0, minimumWidthMm);
		const fitsNormal = lengthMm >= neededLength && widthMm >= neededWidth;
		const fitsRotated = allowRotation && lengthMm >= neededWidth && widthMm >= neededLength;

		return fitsNormal || fitsRotated;
	}

	function wasteFor(lengthMm: number, widthMm: number) {
		if (!hasDimensionSearch) return 0;

		const neededArea = Math.max(0, minimumLengthMm) * Math.max(0, minimumWidthMm);
		return lengthMm * widthMm - neededArea;
	}

	function clearDimensions() {
		minimumLengthMm = 0;
		minimumWidthMm = 0;
	}
</script>

<section class="grid gap-5">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<p class="text-sm font-bold tracking-wide text-emerald-700 uppercase">Consulta</p>
			<h2 class="text-3xl font-black text-stone-950">Stock disponible</h2>
		</div>
		<a
			class="rounded-md bg-emerald-900 px-4 py-3 text-sm font-black text-white"
			href={resolve('/stock/cargar')}
		>
			Cargar stock
		</a>
	</div>

	<div class="grid gap-3 rounded-md border border-stone-200 bg-white p-4 shadow-sm lg:grid-cols-4">
		<label class="grid gap-1 text-sm font-semibold text-stone-700">
			<span>Material</span>
			<select
				bind:value={materialFilter}
				class="min-h-11 rounded-md border border-stone-300 bg-white px-3 text-base"
			>
				<option value="todos">Todos</option>
				{#each materials as material (material.id)}
					<option value={material.id}>{material.name}</option>
				{/each}
			</select>
		</label>
		<label class="grid gap-1 text-sm font-semibold text-stone-700">
			<span>Tipo</span>
			<select
				bind:value={kindFilter}
				class="min-h-11 rounded-md border border-stone-300 bg-white px-3 text-base"
			>
				<option value="todos">Todos</option>
				<option value="plancha">Planchas</option>
				<option value="remanente">Remanentes</option>
			</select>
		</label>
		<label class="grid gap-1 text-sm font-semibold text-stone-700">
			<span>Largo mínimo</span>
			<input
				bind:value={minimumLengthMm}
				type="number"
				min="0"
				placeholder="300"
				class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
			/>
		</label>
		<label class="grid gap-1 text-sm font-semibold text-stone-700">
			<span>Ancho mínimo</span>
			<input
				bind:value={minimumWidthMm}
				type="number"
				min="0"
				placeholder="200"
				class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
			/>
		</label>
		<div class="grid gap-2">
			<label
				class="flex min-h-11 items-center gap-2 rounded-md border border-stone-300 px-3 text-sm font-bold text-stone-700"
			>
				<input bind:checked={allowRotation} type="checkbox" />
				Permitir rotar
			</label>
			<button
				type="button"
				class="min-h-10 rounded-md border border-stone-300 px-3 text-sm font-bold text-stone-700 hover:bg-stone-100"
				onclick={clearDimensions}
			>
				Limpiar medidas
			</button>
		</div>
	</div>

	{#if hasDimensionSearch}
		<div class="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
			<p class="font-black">Búsqueda por dimensiones</p>
			<p class="mt-1">
				Necesito algo de al menos {minimumLengthMm || 0} x {minimumWidthMm || 0} mm.
				{allowRotation ? 'Se permite rotación.' : 'Sin rotación.'} Coincidencias:
				<strong>{filteredStock.length}</strong>.
			</p>
		</div>
	{/if}

	<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
		{#each filteredStock as piece (piece.id)}
			<StockPieceCard {piece} />
		{:else}
			<p class="rounded-md border border-stone-200 bg-white p-5 text-stone-600">
				No hay piezas disponibles para esos filtros.
			</p>
		{/each}
	</div>
</section>

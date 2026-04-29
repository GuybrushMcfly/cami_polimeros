<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getMaterialName, materials } from '$lib/data/materials';
	import { formatArea } from '$lib/domain/area';
	import { getAvailableStock } from '$lib/domain/stock-selection';
	import { stockStore } from '$lib/stores/stock';
	import type { MaterialId, StockPieceKind } from '$lib/types';
	import { Download, Filter, Printer, RotateCcw, Search, SlidersHorizontal } from 'lucide-svelte';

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
	const totalArea = $derived(filteredStock.reduce((total, piece) => total + piece.areaCm2, 0));
	const sheets = $derived(filteredStock.filter((piece) => piece.kind === 'plancha').length);
	const remnants = $derived(filteredStock.filter((piece) => piece.kind === 'remanente').length);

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
			<p class="app-kicker">Consulta</p>
			<h2 class="app-title">Stock disponible</h2>
		</div>
		<a class="app-button-primary" href={resolve('/stock/cargar')}>Cargar stock</a>
	</div>

	<div class="grid gap-4 md:grid-cols-4">
		<div class="app-card">
			<p class="app-kicker">Total items</p>
			<p class="mt-2 text-3xl font-black text-slate-950">{filteredStock.length}</p>
		</div>
		<div class="app-card">
			<p class="app-kicker">Área disponible</p>
			<p class="mt-2 text-3xl font-black text-slate-950">{formatArea(totalArea)}</p>
		</div>
		<div class="app-card">
			<p class="app-kicker">Planchas</p>
			<p class="mt-2 text-3xl font-black text-slate-950">{sheets}</p>
		</div>
		<div class="app-card">
			<p class="app-kicker">Remanentes</p>
			<p class="mt-2 text-3xl font-black text-slate-950">{remnants}</p>
		</div>
	</div>

	<div class="app-panel overflow-hidden">
		<div class="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 bg-slate-50/70 p-4">
			<div class="grid flex-1 gap-3 lg:grid-cols-[minmax(220px,1fr)_170px_150px_140px_140px_auto]">
				<label class="app-label">
					<span class="sr-only">Buscar</span>
					<span class="relative">
						<Search class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" size={18} />
						<input
							class="app-input w-full pl-10"
							placeholder="Buscar material, ID o dimensiones..."
							readonly
						/>
					</span>
				</label>
				<label class="app-label">
					<span>Material</span>
					<select bind:value={materialFilter} class="app-input">
						<option value="todos">Todos</option>
						{#each materials as material (material.id)}
							<option value={material.id}>{material.name}</option>
						{/each}
					</select>
				</label>
				<label class="app-label">
					<span>Tipo</span>
					<select bind:value={kindFilter} class="app-input">
						<option value="todos">Todos</option>
						<option value="plancha">Planchas</option>
						<option value="remanente">Remanentes</option>
					</select>
				</label>
				<label class="app-label">
					<span>Largo min.</span>
					<input bind:value={minimumLengthMm} type="number" min="0" class="app-input" />
				</label>
				<label class="app-label">
					<span>Ancho min.</span>
					<input bind:value={minimumWidthMm} type="number" min="0" class="app-input" />
				</label>
				<div class="flex items-end gap-2">
					<button class="app-icon-button" type="button" title="Limpiar medidas" onclick={clearDimensions}>
						<RotateCcw size={18} />
					</button>
					<label class="flex min-h-10 items-center gap-2 border border-slate-300 bg-white px-3 text-xs font-black text-slate-700 uppercase">
						<input bind:checked={allowRotation} type="checkbox" />
						Rotar
					</label>
				</div>
			</div>
			<div class="flex items-center gap-2">
				<button class="app-button-secondary" type="button"><Filter size={16} />Filtrar</button>
				<button class="app-button-secondary" type="button">
					<SlidersHorizontal size={16} />Ordenar
				</button>
				<button class="app-icon-button" type="button" aria-label="Descargar"><Download size={18} /></button>
				<button class="app-icon-button" type="button" aria-label="Imprimir"><Printer size={18} /></button>
			</div>
		</div>

		{#if hasDimensionSearch}
			<div class="border-b border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
				<strong>Búsqueda por dimensiones:</strong>
				{minimumLengthMm || 0} x {minimumWidthMm || 0} mm.
				{allowRotation ? 'Se permite rotación.' : 'Sin rotación.'}
			</div>
		{/if}

		<div class="overflow-x-auto">
			<table class="app-table min-w-[820px]">
				<thead>
					<tr>
						<th class="w-12"><input type="checkbox" /></th>
						<th>ID material</th>
						<th>Tipo de material</th>
						<th class="text-right">Largo (mm)</th>
						<th class="text-right">Ancho (mm)</th>
						<th class="text-right">Área</th>
						<th class="text-center">Estado</th>
					</tr>
				</thead>
				<tbody>
					{#each filteredStock as piece (piece.id)}
						<tr>
							<td><input type="checkbox" /></td>
							<td class="font-mono font-black text-emerald-950">{piece.id.toUpperCase()}</td>
							<td>
								<div class="flex items-center gap-2">
									<span
										class={[
											'h-3 w-3',
											piece.kind === 'plancha' ? 'bg-slate-400' : 'bg-amber-200'
										]}
									></span>
									<span class="font-semibold text-slate-900">{getMaterialName(piece.materialId)}</span>
									<span class="text-xs font-bold text-slate-400 uppercase">/{piece.kind}</span>
								</div>
							</td>
							<td class="text-right font-mono">{piece.lengthMm.toFixed(2)}</td>
							<td class="text-right font-mono">{piece.widthMm.toFixed(2)}</td>
							<td class="text-right font-mono">{formatArea(piece.areaCm2)}</td>
							<td class="text-center">
								<span class="app-badge border-emerald-200 bg-emerald-50 text-emerald-700">
									<span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
									{piece.availability}
								</span>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="7" class="py-8 text-center text-slate-500">
								No hay piezas disponibles para esos filtros.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4">
			<p class="text-sm text-slate-500">Filas mostradas: {filteredStock.length}</p>
			<div class="flex items-center gap-2">
				<span class="border border-emerald-900 bg-emerald-900 px-3 py-1 font-mono text-xs text-white">1</span>
				<span class="border border-slate-200 px-3 py-1 font-mono text-xs text-slate-500">2</span>
				<span class="border border-slate-200 px-3 py-1 font-mono text-xs text-slate-500">3</span>
			</div>
		</div>
	</div>
</section>

<script lang="ts">
	import { formatArea, formatMeasure } from '$lib/domain/area';
	import type { CutSimulation, StockPiece } from '$lib/types';

	let { stockPiece, simulation, maxHeight } = $props<{
		stockPiece: StockPiece;
		simulation: CutSimulation;
		maxHeight?: number;
	}>();

	const colors = ['bg-emerald-500', 'bg-sky-500', 'bg-amber-500', 'bg-rose-500', 'bg-violet-500'];

	function pct(value: number, total: number) {
		return `${Math.max(0, Math.min(100, (value / total) * 100))}%`;
	}
</script>

<div class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
	<div class="mb-4 flex flex-wrap items-start justify-between gap-3">
		<div>
			<p class="text-xs font-bold tracking-wide text-emerald-700 uppercase">Simulación</p>
			<h3 class="text-lg font-black text-stone-950">
				{formatMeasure(stockPiece.lengthMm, stockPiece.widthMm)}
			</h3>
		</div>
		<div class="text-right text-sm text-stone-600">
			<p><strong class="text-stone-950">{formatArea(simulation.usedAreaCm2)}</strong> usados</p>
			<p>{formatArea(simulation.wasteAreaCm2)} libres estimados</p>
		</div>
	</div>

	<div class="overflow-hidden rounded-md border border-stone-300 bg-stone-100 p-2">
		<div
			class="relative mx-auto overflow-hidden rounded bg-white shadow-inner"
			style={`aspect-ratio: ${stockPiece.lengthMm} / ${stockPiece.widthMm}; max-height: ${maxHeight ?? 420}px;`}
		>
			{#each simulation.placedPieces as piece, index (piece.id)}
				<div
					class={[
						'absolute flex items-center justify-center overflow-hidden rounded-sm border border-white/80 p-1 text-center text-[11px] leading-tight font-black text-white shadow-sm',
						colors[index % colors.length]
					]}
					style={`left:${pct(piece.xMm, stockPiece.lengthMm)};top:${pct(piece.yMm, stockPiece.widthMm)};width:${pct(piece.lengthMm, stockPiece.lengthMm)};height:${pct(piece.widthMm, stockPiece.widthMm)};`}
					title={`${piece.label} ${formatMeasure(piece.lengthMm, piece.widthMm)}`}
				>
					<span>{piece.label}{piece.rotated ? ' R' : ''}</span>
				</div>
			{/each}
		</div>
	</div>

	{#if simulation.suggestedRemnants.length > 0}
		<div class="mt-4 grid gap-2 sm:grid-cols-2">
			{#each simulation.suggestedRemnants as remnant (remnant.id)}
				<div class="rounded border border-stone-200 bg-stone-50 p-3 text-sm">
					<p class="font-bold text-stone-950">{remnant.label}</p>
					<p class="text-stone-600">
						{formatMeasure(remnant.lengthMm, remnant.widthMm)} · {formatArea(remnant.areaCm2)}
					</p>
				</div>
			{/each}
		</div>
	{/if}
</div>

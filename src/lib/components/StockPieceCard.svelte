<script lang="ts">
	import { getMaterialName } from '$lib/data/materials';
	import { formatArea, formatMeasure } from '$lib/domain/area';
	import type { StockPiece } from '$lib/types';

	let { piece, compact = false } = $props<{ piece: StockPiece; compact?: boolean }>();
</script>

<article class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
	<div class="flex items-start justify-between gap-3">
		<div>
			<p class="text-xs font-bold tracking-wide text-emerald-700 uppercase">
				{getMaterialName(piece.materialId)}
			</p>
			<h3 class="mt-1 text-base font-black text-stone-950">
				{formatMeasure(piece.lengthMm, piece.widthMm)}
			</h3>
		</div>
		<span
			class={[
				'rounded px-2 py-1 text-xs font-bold uppercase',
				piece.kind === 'plancha' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'
			]}
		>
			{piece.kind}
		</span>
	</div>

	<div class={['mt-4 grid gap-2 text-sm text-stone-600', compact ? 'grid-cols-1' : 'grid-cols-2']}>
		<p><strong class="text-stone-950">Área:</strong> {formatArea(piece.areaCm2)}</p>
		<p><strong class="text-stone-950">Estado:</strong> {piece.status}</p>
		<p><strong class="text-stone-950">Stock:</strong> {piece.availability}</p>
	</div>
</article>

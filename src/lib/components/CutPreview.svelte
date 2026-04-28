<script lang="ts">
	import { formatArea, formatMeasure } from '$lib/domain/area';
	import type { CutSimulation, PlacedPiece, StockPiece } from '$lib/types';

	let {
		stockPiece,
		simulation,
		maxHeight,
		editable = false,
		onChange
	} = $props<{
		stockPiece: StockPiece;
		simulation: CutSimulation;
		maxHeight?: number;
		editable?: boolean;
		onChange?: (simulation: CutSimulation) => void;
	}>();

	const colors = ['bg-emerald-500', 'bg-sky-500', 'bg-amber-500', 'bg-rose-500', 'bg-violet-500'];
	let board: HTMLDivElement;
	let dragging = $state<{
		id: string;
		offsetX: number;
		offsetY: number;
	} | null>(null);

	const hasOverlaps = $derived(
		simulation.placedPieces.some((piece: PlacedPiece, index: number) =>
			simulation.placedPieces.some(
				(other: PlacedPiece, otherIndex: number) => index !== otherIndex && overlaps(piece, other)
			)
		)
	);

	function pct(value: number, total: number) {
		return `${Math.max(0, Math.min(100, (value / total) * 100))}%`;
	}

	function pointerToMm(event: PointerEvent) {
		const rect = board.getBoundingClientRect();
		return {
			x: ((event.clientX - rect.left) / rect.width) * stockPiece.lengthMm,
			y: ((event.clientY - rect.top) / rect.height) * stockPiece.widthMm
		};
	}

	function startDrag(event: PointerEvent, piece: PlacedPiece) {
		if (!editable) return;

		const pointer = pointerToMm(event);
		dragging = {
			id: piece.id,
			offsetX: pointer.x - piece.xMm,
			offsetY: pointer.y - piece.yMm
		};
		board.setPointerCapture(event.pointerId);
	}

	function movePiece(event: PointerEvent) {
		if (!dragging || !editable) return;

		const pointer = pointerToMm(event);
		const piece = simulation.placedPieces.find((item: PlacedPiece) => item.id === dragging?.id);
		if (!piece) return;

		const xMm = clamp(pointer.x - dragging.offsetX, 0, stockPiece.lengthMm - piece.lengthMm);
		const yMm = clamp(pointer.y - dragging.offsetY, 0, stockPiece.widthMm - piece.widthMm);
		emitPlacement(piece.id, { xMm, yMm });
	}

	function endDrag(event: PointerEvent) {
		if (!dragging) return;
		dragging = null;

		if (board.hasPointerCapture(event.pointerId)) {
			board.releasePointerCapture(event.pointerId);
		}
	}

	function rotatePiece(piece: PlacedPiece) {
		const nextLength = piece.widthMm;
		const nextWidth = piece.lengthMm;
		const xMm = clamp(piece.xMm, 0, stockPiece.lengthMm - nextLength);
		const yMm = clamp(piece.yMm, 0, stockPiece.widthMm - nextWidth);

		emitPlacement(piece.id, {
			lengthMm: nextLength,
			widthMm: nextWidth,
			xMm,
			yMm,
			rotated: !piece.rotated
		});
	}

	function emitPlacement(id: string, patch: Partial<PlacedPiece>) {
		onChange?.(
			recalculateSimulation({
				...simulation,
				placedPieces: simulation.placedPieces.map((piece: PlacedPiece) =>
					piece.id === id ? { ...piece, ...patch } : piece
				)
			})
		);
	}

	function recalculateSimulation(next: CutSimulation): CutSimulation {
		const bounds = next.placedPieces.reduce(
			(current, piece) => ({
				lengthMm: Math.max(current.lengthMm, piece.xMm + piece.lengthMm),
				widthMm: Math.max(current.widthMm, piece.yMm + piece.widthMm)
			}),
			{ lengthMm: 0, widthMm: 0 }
		);

		return {
			...next,
			bounds,
			wasteAreaCm2: Math.max(0, stockPiece.areaCm2 - next.usedAreaCm2)
		};
	}

	function clamp(value: number, min: number, max: number) {
		return Math.min(Math.max(value, min), Math.max(min, max));
	}

	function overlaps(a: PlacedPiece, b: PlacedPiece) {
		return !(
			a.xMm + a.lengthMm <= b.xMm ||
			b.xMm + b.lengthMm <= a.xMm ||
			a.yMm + a.widthMm <= b.yMm ||
			b.yMm + b.widthMm <= a.yMm
		);
	}

	function pieceHasOverlap(piece: PlacedPiece) {
		return simulation.placedPieces.some(
			(other: PlacedPiece) => other.id !== piece.id && overlaps(piece, other)
		);
	}
</script>

<div class="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
	<div class="mb-4 flex flex-wrap items-start justify-between gap-3">
		<div>
			<p class="text-xs font-bold tracking-wide text-emerald-700 uppercase">Simulación</p>
			<h3 class="text-lg font-black text-stone-950">
				{formatMeasure(stockPiece.lengthMm, stockPiece.widthMm)}
			</h3>
			{#if editable}
				<p class="mt-1 text-xs font-semibold text-stone-500">
					Arrastrá las piezas dentro de la plancha. Rotar cambia orientación.
				</p>
			{/if}
		</div>
		<div class="text-right text-sm text-stone-600">
			<p><strong class="text-stone-950">{formatArea(simulation.usedAreaCm2)}</strong> usados</p>
			<p>{formatArea(simulation.wasteAreaCm2)} libres estimados</p>
		</div>
	</div>

	{#if editable && hasOverlaps}
		<p
			class="mb-3 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm font-bold text-rose-800"
		>
			Hay piezas superpuestas. Podés generar igual la demo, pero conviene acomodarlas antes.
		</p>
	{/if}

	<div class="overflow-hidden rounded-md border border-stone-300 bg-stone-100 p-2">
		<div
			bind:this={board}
			role={editable ? 'application' : 'img'}
			aria-label={editable ? 'Editor de acomodo de piezas' : 'Vista del acomodo de piezas'}
			class="relative mx-auto overflow-hidden rounded bg-white shadow-inner"
			style={`aspect-ratio: ${stockPiece.lengthMm} / ${stockPiece.widthMm}; max-height: ${maxHeight ?? 420}px;`}
			onpointermove={movePiece}
			onpointerup={endDrag}
			onpointercancel={endDrag}
		>
			{#each simulation.placedPieces as piece, index (piece.id)}
				<div
					role="button"
					tabindex={editable ? 0 : -1}
					aria-disabled={!editable}
					aria-label={`${piece.label} ${formatMeasure(piece.lengthMm, piece.widthMm)}`}
					class={[
						'absolute flex items-center justify-center overflow-hidden rounded-sm border p-1 text-center text-[11px] leading-tight font-black text-white shadow-sm',
						editable ? 'touch-none select-none' : '',
						editable ? 'cursor-move' : '',
						pieceHasOverlap(piece) ? 'border-rose-900 bg-rose-600' : 'border-white/80',
						pieceHasOverlap(piece) ? '' : colors[index % colors.length]
					]}
					style={`left:${pct(piece.xMm, stockPiece.lengthMm)};top:${pct(piece.yMm, stockPiece.widthMm)};width:${pct(piece.lengthMm, stockPiece.lengthMm)};height:${pct(piece.widthMm, stockPiece.widthMm)};`}
					title={`${piece.label} ${formatMeasure(piece.lengthMm, piece.widthMm)}`}
					onpointerdown={(event) => startDrag(event, piece)}
				>
					<span>{piece.label}{piece.rotated ? ' R' : ''}</span>
					{#if editable}
						<button
							type="button"
							class="absolute top-1 right-1 rounded bg-white/90 px-1 text-[10px] font-black text-stone-950"
							onpointerdown={(event) => event.stopPropagation()}
							onclick={(event) => {
								event.stopPropagation();
								rotatePiece(piece);
							}}
						>
							Rotar
						</button>
					{/if}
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

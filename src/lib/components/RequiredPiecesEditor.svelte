<script lang="ts">
	import { makeId } from '$lib/domain/ids';
	import type { RequiredPiece } from '$lib/types';

	let { pieces, onChange } = $props<{
		pieces: RequiredPiece[];
		onChange: (pieces: RequiredPiece[]) => void;
	}>();

	function updatePiece(id: string, patch: Partial<RequiredPiece>) {
		onChange(
			pieces.map((piece: RequiredPiece) => (piece.id === id ? { ...piece, ...patch } : piece))
		);
	}

	function addPiece() {
		onChange([
			...pieces,
			{
				id: makeId('req'),
				label: `Pieza ${pieces.length + 1}`,
				lengthMm: 300,
				widthMm: 200,
				quantity: 1
			}
		]);
	}

	function removePiece(id: string) {
		onChange(pieces.filter((piece: RequiredPiece) => piece.id !== id));
	}
</script>

<div class="grid gap-3">
	<div class="flex items-center justify-between gap-3">
		<h2 class="text-lg font-black text-stone-950">Piezas necesarias</h2>
		<button
			type="button"
			class="min-h-10 rounded-md bg-stone-900 px-3 text-sm font-bold text-white hover:bg-stone-700"
			onclick={addPiece}
		>
			Agregar
		</button>
	</div>

	<div class="grid gap-3">
		{#each pieces as piece (piece.id)}
			<div
				class="grid gap-3 rounded-md border border-stone-200 bg-white p-3 shadow-sm md:grid-cols-[1fr_120px_120px_100px_auto] md:items-end"
			>
				<label class="grid gap-1 text-sm font-semibold text-stone-700">
					<span>Nombre</span>
					<input
						class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
						value={piece.label}
						oninput={(event) => updatePiece(piece.id, { label: event.currentTarget.value })}
					/>
				</label>
				<label class="grid gap-1 text-sm font-semibold text-stone-700">
					<span>Largo</span>
					<input
						type="number"
						min="1"
						class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
						value={piece.lengthMm}
						oninput={(event) =>
							updatePiece(piece.id, { lengthMm: Number(event.currentTarget.value) })}
					/>
				</label>
				<label class="grid gap-1 text-sm font-semibold text-stone-700">
					<span>Ancho</span>
					<input
						type="number"
						min="1"
						class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
						value={piece.widthMm}
						oninput={(event) =>
							updatePiece(piece.id, { widthMm: Number(event.currentTarget.value) })}
					/>
				</label>
				<label class="grid gap-1 text-sm font-semibold text-stone-700">
					<span>Cant.</span>
					<input
						type="number"
						min="1"
						class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
						value={piece.quantity}
						oninput={(event) =>
							updatePiece(piece.id, { quantity: Number(event.currentTarget.value) })}
					/>
				</label>
				<button
					type="button"
					class="min-h-11 rounded-md border border-stone-300 px-3 text-sm font-bold text-stone-700 hover:bg-stone-100"
					onclick={() => removePiece(piece.id)}
				>
					Quitar
				</button>
			</div>
		{/each}
	</div>
</div>

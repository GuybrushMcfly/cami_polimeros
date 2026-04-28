<script lang="ts">
	import MaterialSelect from '$lib/components/MaterialSelect.svelte';
	import { stockStore } from '$lib/stores/stock';
	import type { MaterialId, PieceStatus } from '$lib/types';

	let materialId = $state<MaterialId>('material-1');
	let quantity = $state(1);
	let lengthMm = $state(1000);
	let widthMm = $state(600);
	let status = $state<PieceStatus>('bueno');
	let saved = $state(false);

	function saveStock() {
		stockStore.addInitialStock({
			materialId,
			quantity: Math.max(1, quantity),
			lengthMm: Math.max(1, lengthMm),
			widthMm: Math.max(1, widthMm),
			status
		});
		saved = true;
		quantity = 1;
	}
</script>

<section class="mx-auto grid max-w-3xl gap-5">
	<div>
		<p class="text-sm font-bold tracking-wide text-emerald-700 uppercase">Ingreso</p>
		<h2 class="text-3xl font-black text-stone-950">Cargar stock inicial</h2>
	</div>

	<form
		class="grid gap-4 rounded-md border border-stone-200 bg-white p-4 shadow-sm"
		onsubmit={(event) => {
			event.preventDefault();
			saveStock();
		}}
	>
		<MaterialSelect bind:value={materialId} />

		<div class="grid gap-4 md:grid-cols-3">
			<label class="grid gap-1 text-sm font-semibold text-stone-700">
				<span>Cantidad</span>
				<input
					bind:value={quantity}
					type="number"
					min="1"
					class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
				/>
			</label>
			<label class="grid gap-1 text-sm font-semibold text-stone-700">
				<span>Largo mm</span>
				<input
					bind:value={lengthMm}
					type="number"
					min="1"
					class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
				/>
			</label>
			<label class="grid gap-1 text-sm font-semibold text-stone-700">
				<span>Ancho mm</span>
				<input
					bind:value={widthMm}
					type="number"
					min="1"
					class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
				/>
			</label>
		</div>

		<label class="grid gap-1 text-sm font-semibold text-stone-700">
			<span>Estado inicial</span>
			<select
				bind:value={status}
				class="min-h-11 rounded-md border border-stone-300 bg-white px-3 text-base"
			>
				<option value="bueno">Bueno</option>
				<option value="malo">Malo</option>
			</select>
		</label>

		<div class="flex flex-wrap items-center gap-3">
			<button
				class="min-h-11 rounded-md bg-emerald-900 px-5 text-sm font-black text-white hover:bg-emerald-800"
			>
				Agregar al stock
			</button>
			{#if saved}
				<p class="text-sm font-bold text-emerald-700">Stock agregado.</p>
			{/if}
		</div>
	</form>
</section>

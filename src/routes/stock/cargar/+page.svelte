<script lang="ts">
	import MaterialSelect from '$lib/components/MaterialSelect.svelte';
	import { stockStore } from '$lib/stores/stock';
	import type { MaterialId, PieceStatus } from '$lib/types';
	import { PackagePlus } from 'lucide-svelte';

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

<section class="mx-auto grid max-w-4xl gap-5">
	<div>
		<p class="app-kicker">Ingreso</p>
		<h2 class="app-title">Cargar stock inicial</h2>
	</div>

	<form
		class="app-panel grid gap-5 p-5"
		onsubmit={(event) => {
			event.preventDefault();
			saveStock();
		}}
	>
		<div class="grid gap-4 md:grid-cols-[1fr_180px]">
			<MaterialSelect bind:value={materialId} />
			<label class="app-label">
				<span>Estado inicial</span>
				<select bind:value={status} class="app-input">
					<option value="bueno">Bueno</option>
					<option value="malo">Malo</option>
				</select>
			</label>
		</div>

		<div class="grid gap-4 md:grid-cols-3">
			<label class="app-label">
				<span>Cantidad</span>
				<input bind:value={quantity} type="number" min="1" class="app-input" />
			</label>
			<label class="app-label">
				<span>Largo mm</span>
				<input bind:value={lengthMm} type="number" min="1" class="app-input" />
			</label>
			<label class="app-label">
				<span>Ancho mm</span>
				<input bind:value={widthMm} type="number" min="1" class="app-input" />
			</label>
		</div>

		<div class="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
			<button class="app-button-primary">
				<PackagePlus size={18} />
				Agregar al stock
			</button>
			{#if saved}
				<p class="app-badge border-emerald-200 bg-emerald-50 text-emerald-700">Stock agregado</p>
			{/if}
		</div>
	</form>
</section>

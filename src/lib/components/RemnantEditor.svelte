<script lang="ts">
	import { calculateAreaCm2, formatArea } from '$lib/domain/area';
	import type { SuggestedRemnant } from '$lib/types';

	let { remnants, onChange } = $props<{
		remnants: SuggestedRemnant[];
		onChange: (remnants: SuggestedRemnant[]) => void;
	}>();

	function updateRemnant(id: string, patch: Partial<SuggestedRemnant>) {
		onChange(
			remnants.map((remnant: SuggestedRemnant) => {
				if (remnant.id !== id) return remnant;

				const next = { ...remnant, ...patch };
				return {
					...next,
					areaCm2: calculateAreaCm2(next.lengthMm, next.widthMm)
				};
			})
		);
	}
</script>

<div class="grid gap-3">
	<h2 class="text-lg font-black text-stone-950">Remanentes</h2>

	{#if remnants.length === 0}
		<p class="rounded-md border border-stone-200 bg-white p-4 text-sm text-stone-600">
			No hay remanentes sugeridos para este corte.
		</p>
	{:else}
		{#each remnants as remnant (remnant.id)}
			<div
				class="grid gap-3 rounded-md border border-stone-200 bg-white p-3 shadow-sm md:grid-cols-[1fr_120px_120px_120px_120px] md:items-end"
			>
				<label class="grid gap-1 text-sm font-semibold text-stone-700">
					<span>Nombre</span>
					<input
						class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
						value={remnant.label}
						oninput={(event) => updateRemnant(remnant.id, { label: event.currentTarget.value })}
					/>
				</label>
				<label class="grid gap-1 text-sm font-semibold text-stone-700">
					<span>Largo</span>
					<input
						type="number"
						min="0"
						class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
						value={remnant.lengthMm}
						oninput={(event) =>
							updateRemnant(remnant.id, { lengthMm: Number(event.currentTarget.value) })}
					/>
				</label>
				<label class="grid gap-1 text-sm font-semibold text-stone-700">
					<span>Ancho</span>
					<input
						type="number"
						min="0"
						class="min-h-11 rounded-md border border-stone-300 px-3 text-base"
						value={remnant.widthMm}
						oninput={(event) =>
							updateRemnant(remnant.id, { widthMm: Number(event.currentTarget.value) })}
					/>
				</label>
				<label class="grid gap-1 text-sm font-semibold text-stone-700">
					<span>Estado</span>
					<select
						class="min-h-11 rounded-md border border-stone-300 bg-white px-3 text-base"
						value={remnant.status}
						onchange={(event) =>
							updateRemnant(remnant.id, {
								status: event.currentTarget.value as SuggestedRemnant['status']
							})}
					>
						<option value="bueno">Bueno</option>
						<option value="malo">Malo</option>
					</select>
				</label>
				<label
					class="flex min-h-11 items-center gap-2 rounded-md border border-stone-300 px-3 text-sm font-bold text-stone-700"
				>
					<input
						type="checkbox"
						checked={remnant.discarded}
						onchange={(event) =>
							updateRemnant(remnant.id, { discarded: event.currentTarget.checked })}
					/>
					Descartar
				</label>
				<p class="text-sm text-stone-600 md:col-span-5">
					Área recalculada: {formatArea(remnant.areaCm2)}
				</p>
			</div>
		{/each}
	{/if}
</div>

<script lang="ts">
	import { materials } from '$lib/data/materials';
	import type { MaterialId } from '$lib/types';

	let {
		value = $bindable<MaterialId>(),
		id = 'material',
		label = 'Material'
	} = $props<{
		value: MaterialId;
		id?: string;
		label?: string;
	}>();
</script>

<label class="grid gap-1.5 text-sm font-semibold text-stone-700" for={id}>
	<span>{label}</span>
	<select
		{id}
		bind:value
		class="min-h-11 rounded-md border border-stone-300 bg-white px-3 text-base text-stone-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
	>
		{#each materials as material (material.id)}
			<option value={material.id}>{material.name}</option>
		{/each}
	</select>
</label>

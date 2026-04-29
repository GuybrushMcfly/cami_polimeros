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

<label class="app-label" for={id}>
	<span>{label}</span>
	<select
		{id}
		bind:value
		class="app-input"
	>
		{#each materials as material (material.id)}
			<option value={material.id}>{material.name}</option>
		{/each}
	</select>
</label>

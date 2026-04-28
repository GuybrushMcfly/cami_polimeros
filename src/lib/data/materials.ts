import type { Material } from '$lib/types';

export const materials: Material[] = [
	{ id: 'material-1', name: 'Material 1' },
	{ id: 'material-2', name: 'Material 2' },
	{ id: 'material-3', name: 'Material 3' },
	{ id: 'material-4', name: 'Material 4' }
];

export function getMaterialName(materialId: string) {
	return materials.find((material) => material.id === materialId)?.name ?? materialId;
}

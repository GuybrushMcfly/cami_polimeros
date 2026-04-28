import { browser } from '$app/environment';
import { calculateAreaCm2 } from '$lib/domain/area';
import { makeId } from '$lib/domain/ids';
import { seedStock } from '$lib/data/seed-stock';
import type { MaterialId, PieceStatus, StockPiece, SuggestedRemnant } from '$lib/types';
import { writable } from 'svelte/store';

const storageKey = 'cami-polimeros-stock';

function createStockStore() {
	const initial = browser ? readStock() : seedStock;
	const { subscribe, set, update } = writable<StockPiece[]>(initial);

	if (browser) {
		subscribe((value) => localStorage.setItem(storageKey, JSON.stringify(value)));
	}

	return {
		subscribe,
		addInitialStock(input: {
			materialId: MaterialId;
			quantity: number;
			lengthMm: number;
			widthMm: number;
			status: PieceStatus;
		}) {
			update((items) => [
				...items,
				...Array.from({ length: input.quantity }, () => ({
					id: makeId('stock'),
					materialId: input.materialId,
					kind: 'plancha' as const,
					lengthMm: input.lengthMm,
					widthMm: input.widthMm,
					areaCm2: calculateAreaCm2(input.lengthMm, input.widthMm),
					status: input.status,
					availability: 'disponible' as const,
					source: { type: 'ingreso' as const, refId: 'manual' },
					createdAt: new Date().toISOString()
				}))
			]);
		},
		completeCut(stockPieceId: string, orderId: string, remnants: SuggestedRemnant[]) {
			update((items) => {
				const consumed = items.map((item) =>
					item.id === stockPieceId ? { ...item, availability: 'consumida' as const } : item
				);
				const newRemnants: StockPiece[] = remnants
					.filter((remnant) => !remnant.discarded && remnant.status === 'bueno')
					.map((remnant) => ({
						id: makeId('stock'),
						materialId: items.find((item) => item.id === stockPieceId)?.materialId ?? 'material-1',
						kind: 'remanente',
						lengthMm: remnant.lengthMm,
						widthMm: remnant.widthMm,
						areaCm2: calculateAreaCm2(remnant.lengthMm, remnant.widthMm),
						status: remnant.status,
						availability: 'disponible',
						source: { type: 'corte', refId: orderId },
						createdAt: new Date().toISOString()
					}));

				return [...consumed, ...newRemnants];
			});
		},
		resetDemo() {
			set(seedStock);
		}
	};
}

function readStock() {
	const raw = localStorage.getItem(storageKey);
	if (!raw) return seedStock;

	try {
		return JSON.parse(raw) as StockPiece[];
	} catch {
		return seedStock;
	}
}

export const stockStore = createStockStore();

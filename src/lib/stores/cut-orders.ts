import { browser } from '$app/environment';
import type { CutOrder, SuggestedRemnant } from '$lib/types';
import { writable } from 'svelte/store';

const storageKey = 'cami-polimeros-cut-orders';

function createCutOrderStore() {
	const initial = browser ? readOrders() : [];
	const { subscribe, set, update } = writable<CutOrder[]>(initial);

	if (browser) {
		subscribe((value) => localStorage.setItem(storageKey, JSON.stringify(value)));
	}

	return {
		subscribe,
		addOrder(order: CutOrder) {
			update((orders) => [order, ...orders]);
		},
		finishOrder(orderId: string, remnants: SuggestedRemnant[]) {
			update((orders) =>
				orders.map((order) =>
					order.id === orderId
						? {
								...order,
								status: 'finalizado',
								finishedAt: new Date().toISOString(),
								finalRemnants: remnants
							}
						: order
				)
			);
		},
		resetDemo() {
			set([]);
		}
	};
}

function readOrders() {
	const raw = localStorage.getItem(storageKey);
	if (!raw) return [];

	try {
		return JSON.parse(raw) as CutOrder[];
	} catch {
		return [];
	}
}

export const cutOrdersStore = createCutOrderStore();

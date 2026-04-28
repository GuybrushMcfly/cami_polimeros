import { calculateAreaCm2 } from '$lib/domain/area';
import type { StockPiece } from '$lib/types';

const createdAt = new Date('2026-04-28T10:00:00').toISOString();

export const seedStock: StockPiece[] = [
	stock('stock-1', 'material-1', 'plancha', 1200, 800),
	stock('stock-2', 'material-1', 'plancha', 1000, 600),
	stock('stock-3', 'material-1', 'remanente', 640, 420),
	stock('stock-4', 'material-2', 'plancha', 1500, 700),
	stock('stock-5', 'material-2', 'remanente', 850, 360),
	stock('stock-6', 'material-2', 'remanente', 420, 420),
	stock('stock-7', 'material-3', 'plancha', 900, 900),
	stock('stock-8', 'material-3', 'remanente', 700, 300),
	stock('stock-9', 'material-4', 'plancha', 1300, 650),
	stock('stock-10', 'material-4', 'remanente', 520, 480)
];

function stock(
	id: string,
	materialId: StockPiece['materialId'],
	kind: StockPiece['kind'],
	lengthMm: number,
	widthMm: number
): StockPiece {
	return {
		id,
		materialId,
		kind,
		lengthMm,
		widthMm,
		areaCm2: calculateAreaCm2(lengthMm, widthMm),
		status: 'bueno',
		availability: 'disponible',
		source: { type: 'ingreso', refId: 'demo' },
		createdAt
	};
}

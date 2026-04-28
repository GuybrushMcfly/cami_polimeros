import { simulateCut } from '$lib/domain/cut-simulation';
import type { CutSimulation, MaterialId, RequiredPiece, StockPiece } from '$lib/types';

export type StockSuggestion = {
	stockPiece: StockPiece;
	simulation: CutSimulation;
	score: number;
};

export function getAvailableStock(stock: StockPiece[], materialId?: MaterialId) {
	return stock.filter(
		(piece) =>
			piece.status === 'bueno' &&
			piece.availability === 'disponible' &&
			(!materialId || piece.materialId === materialId)
	);
}

export function findStockSuggestions(
	stock: StockPiece[],
	materialId: MaterialId,
	requiredPieces: RequiredPiece[]
): StockSuggestion[] {
	return getAvailableStock(stock, materialId)
		.map((stockPiece) => {
			const simulation = simulateCut(stockPiece, requiredPieces);
			const utilization =
				stockPiece.areaCm2 > 0 ? simulation.usedAreaCm2 / stockPiece.areaCm2 : 0;

			return {
				stockPiece,
				simulation,
				score: simulation.wasteAreaCm2 - utilization
			};
		})
		.filter((suggestion) => suggestion.simulation.fitsAll)
		.sort((a, b) => a.score - b.score);
}

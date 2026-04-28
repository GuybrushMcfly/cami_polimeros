import { calculateAreaCm2 } from '$lib/domain/area';
import { makeId } from '$lib/domain/ids';
import type {
	CutSimulation,
	PlacedPiece,
	RequiredPiece,
	StockPiece,
	SuggestedRemnant
} from '$lib/types';

type ExpandedPiece = {
	requiredPieceId: string;
	label: string;
	lengthMm: number;
	widthMm: number;
	areaCm2: number;
};

export function simulateCut(
	stockPiece: StockPiece,
	requiredPieces: RequiredPiece[]
): CutSimulation {
	const pieces = expandRequiredPieces(requiredPieces).sort((a, b) => b.areaCm2 - a.areaCm2);
	const placedPieces: PlacedPiece[] = [];
	let cursorX = 0;
	let cursorY = 0;
	let rowHeight = 0;
	let maxX = 0;
	let fitsAll = true;

	for (const piece of pieces) {
		const placement = choosePlacement(piece, stockPiece, cursorX, cursorY, rowHeight);

		if (!placement) {
			fitsAll = false;
			break;
		}

		if (placement.newRow) {
			cursorX = 0;
			cursorY += rowHeight;
			rowHeight = 0;
		}

		placedPieces.push({
			id: makeId('placed'),
			requiredPieceId: piece.requiredPieceId,
			label: piece.label,
			xMm: cursorX,
			yMm: cursorY,
			lengthMm: placement.lengthMm,
			widthMm: placement.widthMm,
			rotated: placement.rotated
		});

		cursorX += placement.lengthMm;
		rowHeight = Math.max(rowHeight, placement.widthMm);
		maxX = Math.max(maxX, cursorX);
	}

	const usedAreaCm2 = placedPieces.reduce(
		(total, piece) => total + calculateAreaCm2(piece.lengthMm, piece.widthMm),
		0
	);
	const usedHeight = placedPieces.length > 0 ? cursorY + rowHeight : 0;
	const bounds = {
		lengthMm: Math.min(stockPiece.lengthMm, maxX),
		widthMm: Math.min(stockPiece.widthMm, usedHeight)
	};
	const wasteAreaCm2 = Math.max(0, stockPiece.areaCm2 - usedAreaCm2);

	return {
		stockPieceId: stockPiece.id,
		placedPieces,
		usedAreaCm2,
		wasteAreaCm2,
		fitsAll,
		bounds,
		suggestedRemnants: fitsAll ? suggestRemnants(stockPiece, bounds) : []
	};
}

function expandRequiredPieces(requiredPieces: RequiredPiece[]): ExpandedPiece[] {
	return requiredPieces.flatMap((piece) =>
		Array.from({ length: piece.quantity }, (_, index) => ({
			requiredPieceId: piece.id,
			label: piece.quantity > 1 ? `${piece.label}.${index + 1}` : piece.label,
			lengthMm: piece.lengthMm,
			widthMm: piece.widthMm,
			areaCm2: calculateAreaCm2(piece.lengthMm, piece.widthMm)
		}))
	);
}

function choosePlacement(
	piece: ExpandedPiece,
	stockPiece: StockPiece,
	cursorX: number,
	cursorY: number,
	rowHeight: number
) {
	const variants = [
		{ lengthMm: piece.lengthMm, widthMm: piece.widthMm, rotated: false },
		{ lengthMm: piece.widthMm, widthMm: piece.lengthMm, rotated: true }
	];

	for (const variant of variants) {
		if (fitsAt(stockPiece, variant.lengthMm, variant.widthMm, cursorX, cursorY)) {
			return { ...variant, newRow: false };
		}
	}

	const nextRowY = cursorY + rowHeight;

	for (const variant of variants) {
		if (fitsAt(stockPiece, variant.lengthMm, variant.widthMm, 0, nextRowY)) {
			return { ...variant, newRow: true };
		}
	}

	return null;
}

function fitsAt(
	stockPiece: StockPiece,
	lengthMm: number,
	widthMm: number,
	xMm: number,
	yMm: number
) {
	return xMm + lengthMm <= stockPiece.lengthMm && yMm + widthMm <= stockPiece.widthMm;
}

function suggestRemnants(
	stockPiece: StockPiece,
	bounds: CutSimulation['bounds']
): SuggestedRemnant[] {
	const remnants: SuggestedRemnant[] = [];
	const rightLength = stockPiece.lengthMm - bounds.lengthMm;
	const rightWidth = bounds.widthMm;
	const bottomLength = stockPiece.lengthMm;
	const bottomWidth = stockPiece.widthMm - bounds.widthMm;

	if (rightLength >= 50 && rightWidth >= 50) {
		remnants.push(remnant('Sobrante derecho', rightLength, rightWidth));
	}

	if (bottomLength >= 50 && bottomWidth >= 50) {
		remnants.push(remnant('Sobrante inferior', bottomLength, bottomWidth));
	}

	return remnants;
}

function remnant(label: string, lengthMm: number, widthMm: number): SuggestedRemnant {
	return {
		id: makeId('remnant'),
		label,
		lengthMm,
		widthMm,
		areaCm2: calculateAreaCm2(lengthMm, widthMm),
		status: 'bueno',
		discarded: false
	};
}

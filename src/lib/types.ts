export type MaterialId = 'material-1' | 'material-2' | 'material-3' | 'material-4';

export type Material = {
	id: MaterialId;
	name: string;
};

export type PieceStatus = 'bueno' | 'malo';
export type PieceAvailability = 'disponible' | 'consumida';
export type StockPieceKind = 'plancha' | 'remanente';

export type StockPiece = {
	id: string;
	materialId: MaterialId;
	kind: StockPieceKind;
	lengthMm: number;
	widthMm: number;
	areaCm2: number;
	status: PieceStatus;
	availability: PieceAvailability;
	source?: {
		type: 'ingreso' | 'corte';
		refId: string;
	};
	createdAt: string;
};

export type RequiredPiece = {
	id: string;
	label: string;
	lengthMm: number;
	widthMm: number;
	quantity: number;
};

export type PlacedPiece = {
	id: string;
	requiredPieceId: string;
	label: string;
	xMm: number;
	yMm: number;
	lengthMm: number;
	widthMm: number;
	rotated: boolean;
};

export type SuggestedRemnant = {
	id: string;
	label: string;
	lengthMm: number;
	widthMm: number;
	areaCm2: number;
	status: PieceStatus;
	discarded?: boolean;
};

export type CutSimulation = {
	stockPieceId: string;
	placedPieces: PlacedPiece[];
	usedAreaCm2: number;
	wasteAreaCm2: number;
	fitsAll: boolean;
	bounds: {
		lengthMm: number;
		widthMm: number;
	};
	suggestedRemnants: SuggestedRemnant[];
};

export type CutOrder = {
	id: string;
	jobName: string;
	materialId: MaterialId;
	stockPieceId: string;
	requiredPieces: RequiredPiece[];
	simulation: CutSimulation;
	status: 'pendiente' | 'finalizado';
	createdAt: string;
	finishedAt?: string;
	finalRemnants?: SuggestedRemnant[];
};

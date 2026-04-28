export function calculateAreaCm2(lengthMm: number, widthMm: number) {
	return Math.round((lengthMm * widthMm) / 100);
}

export function formatArea(areaCm2: number) {
	return `${new Intl.NumberFormat('es-AR').format(areaCm2)} cm2`;
}

export function formatMeasure(lengthMm: number, widthMm: number) {
	return `${lengthMm} x ${widthMm} mm`;
}

export function formatDate(value: string) {
	return new Intl.DateTimeFormat('es-AR', {
		day: '2-digit',
		month: '2-digit',
		hour: '2-digit',
		minute: '2-digit'
	}).format(new Date(value));
}

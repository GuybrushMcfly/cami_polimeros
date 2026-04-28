# Prototipo de Stock de Polimeros

**Fecha:** 2026-04-28
**Contexto:** Definir un prototipo SvelteKit para mostrar la gestion de stock, diseno de trabajos y registro de cortes de planchas/remanentes de polimeros.

## Problema

Actualmente se necesita una forma simple de verificar que piezas de material hay disponibles para un trabajo, elegir la pieza mas conveniente, pedir el corte y registrar los remanentes resultantes.

El prototipo debe servir para demostrar el flujo online tanto en web como en mobile, sin conectar datos reales ni backend productivo. Debe contemplar dos usos principales:

- El disenador busca material disponible para un trabajo y genera un pedido de corte.
- El cortador ve el pedido, usa la pieza indicada, registra el corte y confirma los remanentes.

## Decision

Se va a construir un prototipo en SvelteKit con datos mock/locales, persistidos en `localStorage`, usando cuatro materiales genericos: `Material 1`, `Material 2`, `Material 3` y `Material 4`.

El enfoque elegido es un prototipo operativo con simulacion simple:

- carga inicial de stock;
- consulta de stock disponible;
- diseno de trabajos con una o varias piezas;
- busqueda por material primero;
- sugerencia visual de acomodo en una plancha/remanente;
- generacion de pedidos de corte pendientes;
- finalizacion de cortes con remanentes editables;
- estados simples de pedido: `Pendiente` y `Finalizado`.

La recomendacion de stock debe respetar medidas reales, no solo area. Una pieza disponible sirve si la pieza requerida entra por largo/ancho en orientacion normal o rotada.

## Alternativas descartadas

### Registro simple sin simulacion

Era mas rapido de implementar, pero no mostraba el valor central del sistema: ayudar al disenador a elegir una pieza conveniente y comunicarle al cortador que debe usar.

### Optimizador matematico avanzado

Un motor completo de nesting, cutting stock o bin packing 2D podria encontrar mejores combinaciones, pero aumenta mucho la complejidad. Para esta etapa no se necesita una solucion optima; alcanza con una simulacion visual clara y editable.

### Backend o base de datos real

Para la demo no hace falta. Usar estado local y `localStorage` permite avanzar mas rapido, mostrar el flujo completo y mantener una estructura que luego pueda migrarse a una API o base de datos.

## Diseño

### Flujo general

#### Diseñador

1. Entra a la pantalla de diseno de trabajo.
2. Carga el nombre del trabajo.
3. Elige el material.
4. Agrega una o varias piezas necesarias, con largo, ancho y cantidad.
5. El sistema busca piezas disponibles buenas del material elegido.
6. El sistema simula si las piezas entran en cada plancha/remanente disponible.
7. Muestra la mejor opcion visualmente, priorizando menor desperdicio.
8. El disenador confirma y genera un pedido de corte `Pendiente`.

#### Cortador

1. Entra a la pantalla de pedidos.
2. Abre un pedido `Pendiente`.
3. Ve la pieza de stock indicada, las piezas a cortar y la simulacion sugerida.
4. Registra el corte.
5. El sistema propone remanentes simples.
6. El cortador ajusta, descarta o marca los remanentes como buenos/malos.
7. Finaliza el pedido.
8. El stock se actualiza.

### Pantallas

#### Inicio

Resumen rapido para presentar la demo:

- stock disponible total por material;
- cantidad de planchas y remanentes buenos;
- pedidos pendientes;
- accesos a cargar stock, disenar trabajo y ver pedidos.

#### Cargar stock

Formulario simple:

- material;
- cantidad;
- largo en mm;
- ancho en mm;
- estado inicial.

Al guardar, si la cantidad es mayor a uno, se crean piezas individuales identicas.

#### Stock disponible

Vista de consulta con filtros por:

- material;
- tipo: plancha o remanente;
- estado/disponibilidad.
- dimensiones minimas: "necesito algo de al menos largo x ancho";
- opción para permitir o no rotación en la búsqueda por dimensiones.

En mobile se muestran tarjetas. En desktop puede usarse una tabla mas densa.

#### Diseñar trabajo

Pantalla principal del disenador:

- nombre del trabajo;
- material;
- lista de piezas requeridas;
- busqueda de sugerencia;
- preview visual del acomodo;
- edición manual simple del acomodo: mover piezas dentro de la plancha/remanente y rotarlas;
- alternativas ordenadas por desperdicio;
- accion para generar pedido.

#### Pedidos de corte

Lista separada por pedidos:

- pendientes;
- finalizados.

Cada pedido muestra trabajo, material, pieza de stock elegida, cantidad de piezas y fecha.

#### Detalle / finalizar corte

Pantalla del cortador:

- datos del pedido;
- pieza de stock indicada;
- piezas solicitadas;
- simulacion visual;
- remanentes sugeridos editables.

Al finalizar, el pedido pasa a `Finalizado`.

### Modelo de datos

```ts
type MaterialId = 'material-1' | 'material-2' | 'material-3' | 'material-4';

type Material = {
  id: MaterialId;
  name: string;
};

type StockPiece = {
  id: string;
  materialId: MaterialId;
  kind: 'plancha' | 'remanente';
  lengthMm: number;
  widthMm: number;
  areaCm2: number;
  status: 'bueno' | 'malo';
  availability: 'disponible' | 'consumida';
  source?: {
    type: 'ingreso' | 'corte';
    refId: string;
  };
  createdAt: string;
};

type RequiredPiece = {
  id: string;
  label: string;
  lengthMm: number;
  widthMm: number;
  quantity: number;
};

type PlacedPiece = {
  id: string;
  requiredPieceId: string;
  label: string;
  xMm: number;
  yMm: number;
  lengthMm: number;
  widthMm: number;
  rotated: boolean;
};

type CutSimulation = {
  stockPieceId: string;
  placedPieces: PlacedPiece[];
  usedAreaCm2: number;
  wasteAreaCm2: number;
  fitsAll: boolean;
  suggestedRemnants: SuggestedRemnant[];
};

type SuggestedRemnant = {
  id: string;
  label: string;
  lengthMm: number;
  widthMm: number;
  areaCm2: number;
  status: 'bueno' | 'malo';
};

type CutOrder = {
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
```

### Reglas de stock

- Solo las piezas con `status: 'bueno'` y `availability: 'disponible'` cuentan para busquedas.
- El area se calcula como `(lengthMm * widthMm) / 100`.
- Al finalizar un pedido:
  - la pieza original pasa a `consumida`;
  - los remanentes buenos se crean como nuevas piezas disponibles;
  - los remanentes malos no cuentan como stock disponible.

### Simulación de corte

La simulacion sera simple y visual, implementada en TypeScript:

1. Expandir cantidades de piezas requeridas.
2. Ordenar piezas de mayor a menor area.
3. Probar cada pieza de stock disponible del material elegido.
4. Intentar ubicar las piezas en filas:
   - comenzar arriba a la izquierda;
   - avanzar hacia la derecha;
   - si no entra, bajar a una nueva fila;
   - probar orientacion normal y rotada.
5. Calcular area usada, desperdicio estimado y porcentaje de aprovechamiento.
6. Elegir la opcion con menor desperdicio entre las que entran completas.

La UI debe mostrar un rectangulo de la plancha/remanente con las piezas ubicadas encima. Debe indicar si alguna pieza fue rotada.

En la pantalla de diseño, la simulación puede editarse manualmente de forma simple:

- arrastrar piezas dentro de la plancha/remanente;
- rotar piezas;
- mantener las piezas dentro de los límites de la pieza de stock;
- marcar visualmente superposiciones entre piezas.

La edición manual guarda la posición elegida en el pedido de corte. No recalcula remanentes geométricos perfectos.

### Remanentes sugeridos

La simulacion genera hasta dos remanentes simples:

- sobrante derecho;
- sobrante inferior.

Estos remanentes son una sugerencia, no la verdad final. El cortador puede editar medidas, marcar bueno/malo o descartar antes de finalizar.

Si el diseñador movió piezas manualmente, los remanentes siguen siendo una estimación. La confirmación real queda en la pantalla del cortador.

### Arquitectura SvelteKit

Estructura sugerida:

```txt
src/
  lib/
    data/
      materials.ts
      seed-stock.ts
    stores/
      stock.ts
      cut-orders.ts
    domain/
      area.ts
      cut-simulation.ts
      stock-selection.ts
    components/
      AppShell.svelte
      BottomNav.svelte
      StockPieceCard.svelte
      MaterialSelect.svelte
      CutPreview.svelte
      RemnantEditor.svelte
      RequiredPiecesEditor.svelte
  routes/
    +layout.svelte
    +page.svelte
    stock/
      +page.svelte
    stock/cargar/
      +page.svelte
    diseno/
      +page.svelte
    pedidos/
      +page.svelte
    pedidos/[id]/
      +page.svelte
```

Responsabilidades principales:

- `domain/cut-simulation.ts`: algoritmo de acomodo visual.
- `domain/stock-selection.ts`: filtros y seleccion de mejor pieza.
- `stores/stock.ts`: stock, carga inicial y consumo.
- `stores/cut-orders.ts`: pedidos pendientes/finalizados.
- `CutPreview.svelte`: dibujo responsive de la plancha y piezas.
- `RemnantEditor.svelte`: edicion de remanentes.
- `RequiredPiecesEditor.svelte`: carga de piezas requeridas.

### Experiencia responsive

- Mobile: navegacion inferior con iconos, formularios de una columna y tarjetas tactiles.
- Desktop: navegacion lateral o superior, tablas mas amplias y preview grande.
- Acciones principales visibles:
  - agregar stock;
  - buscar mejor pieza;
  - generar pedido;
  - finalizar corte.

La app debe sentirse como una herramienta operativa, no como una landing page.

## Impacto

El repositorio esta practicamente vacio, por lo que la implementacion puede arrancar con un scaffold SvelteKit nuevo dentro del proyecto.

La primera version no requiere Supabase, API ni autenticacion. El diseno deja preparadas entidades similares a una futura base de datos para que luego sea posible persistir stock, pedidos y movimientos reales.

El prototipo debe priorizar claridad del flujo y demostrabilidad:

- cargar stock inicial;
- buscar una pieza conveniente para un trabajo;
- generar pedido pendiente;
- finalizar corte;
- actualizar remanentes y stock.

No se implementa optimizacion matematica avanzada en esta etapa.

---
name: design
description: Diseño técnico colaborativo antes de implementar. Usar cuando se necesita pensar una decisión de arquitectura, un flujo nuevo, un cambio en la base de datos, o cualquier cosa lo suficientemente compleja como para que valga la pena escribir un spec antes de codear.
---

# Diseño Técnico

## Cuándo activar

- "cómo deberíamos hacer X"
- "necesito pensar cómo armar X"
- "quiero diseñar X antes de implementarlo"
- "hay que decidir cómo modelar X"
- cualquier decisión técnica que afecte más de un archivo o que tenga trade-offs no obvios

## Proceso

### 1. Explorar contexto

Antes de preguntar nada, leer lo relevante:
- `CLAUDE.md` del proyecto
- Los archivos que probablemente se vean afectados
- `.claude/rules/` si la decisión involucra Supabase, RPC, RLS o RBAC
- Specs previos en `.claude/specs/` si hay alguno relacionado

El objetivo es no preguntar lo que ya está documentado.

### 2. Preguntas de a una

Hacer preguntas para entender el problema — una por mensaje, esperar respuesta antes de la siguiente.

Enfocar en:
- ¿Qué problema concreto resuelve esto?
- ¿Qué restricciones existen (performance, RLS, compatibilidad con lo existente)?
- ¿Hay casos edge que importan?
- ¿Qué tan seguido va a cambiar esto?

Parar de preguntar cuando hay suficiente para proponer enfoques.

### 3. Proponer 2-3 enfoques

Presentar las alternativas reales — no una buena y dos malas. Incluir:
- En qué consiste cada enfoque
- Su trade-off principal
- Cuál se recomienda y por qué

Esperar que el usuario elija o pida ajustes antes de avanzar.

### 4. Presentar el diseño en secciones

Una vez elegido el enfoque, desarrollarlo en secciones según la complejidad del tema. Posibles secciones según el tipo de decisión:

**Para decisiones de base de datos:**
- Modelo de datos (tablas, columnas, relaciones)
- RLS y permisos
- RPCs necesarias
- Impacto en lo existente

**Para decisiones de arquitectura frontend:**
- Estructura de archivos
- Flujo de datos (quién fetcha, quién renderiza)
- Tipos principales
- Componentes involucrados

**Para flujos de negocio:**
- Pasos del flujo
- Estados posibles
- Casos edge
- Qué cambia en la UI vs el backend

Presentar una sección, preguntar si está bien, avanzar a la siguiente.

### 5. Auto-review del spec

Antes de guardar, verificar:
- Sin TODOs ni secciones incompletas
- Sin contradicciones entre secciones
- Sin features no pedidas (YAGNI)
- Toda decisión tiene un por qué

### 6. Guardar el spec

```
.claude/specs/YYYY-MM-DD-{tema}.md
```

Formato del archivo:

```markdown
# {Tema}

**Fecha:** YYYY-MM-DD
**Contexto:** una línea de por qué existe este documento

## Problema

Qué se quiere resolver y por qué.

## Decisión

El enfoque elegido y por qué se eligió sobre las alternativas.

## Alternativas descartadas

Qué otras opciones se evaluaron y por qué no se eligieron.

## Diseño

El detalle técnico: modelo, flujo, estructura, lo que aplique.

## Impacto

Qué cambia en el sistema existente. Qué hay que tener en cuenta al implementar.
```

### 7. Transición

Una vez guardado el spec, preguntar cómo sigue:
- ¿Implementamos ahora?
- ¿Hay algo más que diseñar primero?

Si se implementa, invocar el skill que corresponda (`migrar-modulo`, `nuevo-modulo`, etc.) o arrancar directo si es un cambio acotado.

## Principios

- Una pregunta por mensaje, siempre
- No proponer soluciones antes de entender el problema
- El spec es el output — no alcanza con haber hablado en el chat
- YAGNI: si no fue pedido, no va en el diseño
- Si algo ya está documentado en CLAUDE.md, no preguntar sobre eso

import { z } from "zod";

import { logger } from "../../../shared/utils/logger.js";
import type { AreaAssetRow, AreaRef } from "../reports.types.js";

const SOURCE = "reports.areasOverview";

/**
 * Accepts only what the driver can legitimately return for an integer column
 * (number or numeric string). Unlike `z.coerce.number()`, it rejects `null`,
 * `""` and booleans instead of silently turning them into 0.
 */
const dbInt = (min: number) =>
  z
    .union([z.number(), z.string().regex(/^\d+$/)])
    .transform(Number)
    .pipe(z.number().int().min(min));

const nonEmpty = z.string().trim().min(1);

const areaSchema = z.object({
  id: dbInt(1),
  nombre: nonEmpty,
});

const assetSchema = z.object({
  id: dbInt(1),
  areaId: dbInt(1),
  codigoInventario: nonEmpty,
  descripcion: z.string(),
  marcaNombre: nonEmpty,
  categoriaNombre: nonEmpty,
  estado: z.enum(["operativo", "mantenimiento", "fuera_de_servicio"]),
  imagenArchivo: nonEmpty.nullable(),
  responsable: nonEmpty.nullable(),
});

const rawId = (value: unknown): string | number | null =>
  typeof value === "number" || typeof value === "string" ? value : null;

/**
 * Validates raw SQL rows at the persistence boundary.
 * A corrupted row is skipped and reported with a warning; it never aborts the report.
 * Only the entity, the row id and the failing paths are logged (never row values).
 */
function parseRows<S extends z.ZodType>(
  rows: readonly Record<string, unknown>[],
  schema: S,
  entity: "area" | "asset",
): z.output<S>[] {
  const valid: z.output<S>[] = [];

  for (const row of rows) {
    const parsed = schema.safeParse(row);

    if (parsed.success) {
      valid.push(parsed.data);
      continue;
    }

    logger.warn(`Skipping corrupted ${entity} row`, {
      source: SOURCE,
      entity,
      id: rawId(row.id),
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  return valid;
}

export function mapAreaRows(
  rows: readonly Record<string, unknown>[],
): AreaRef[] {
  return parseRows(rows, areaSchema, "area");
}

/** Validates asset rows and drops duplicates (a repeated id means a broken join). */
export function mapAreaAssetRows(
  rows: readonly Record<string, unknown>[],
): AreaAssetRow[] {
  const seen = new Set<number>();
  const items: AreaAssetRow[] = [];

  for (const item of parseRows(rows, assetSchema, "asset")) {
    if (seen.has(item.id)) {
      logger.warn("Skipping duplicated asset row", {
        source: SOURCE,
        entity: "asset",
        id: item.id,
      });
      continue;
    }

    seen.add(item.id);
    items.push(item);
  }

  return items;
}

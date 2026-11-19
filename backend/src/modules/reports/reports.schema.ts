import { z } from "zod";
import { ESTADOS, listAssetsQuerySchema } from "../assets/assets.schema.js";

/** Rango de fechas opcional (`YYYY-MM-DD`), inclusivo en ambos extremos. */
export const exportRangeQuerySchema = z
  .object({
    desde: z.iso.date("La fecha 'desde' no es válida").optional(),
    hasta: z.iso.date("La fecha 'hasta' no es válida").optional(),
  })
  .refine((d) => !d.desde || !d.hasta || d.desde <= d.hasta, {
    message: "'desde' no puede ser posterior a 'hasta'",
    path: ["hasta"],
  });

export const exportAssetsPdfQuerySchema = listAssetsQuerySchema.extend({
  incluirBajas: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const areasOverviewQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => value || undefined),
  areaId: z.coerce.number().int().positive().optional(),
  categoriaId: z.coerce.number().int().positive().optional(),
  estado: z.enum(ESTADOS).default("operativo").optional(),
});
import { z } from "zod";

// CONSTANTES
export const ESTADOS = [
  "operativo",
  "mantenimiento",
  "fuera_de_servicio",
] as const;
// QR
const CODIGO_REGEX = /^[A-Za-z0-9-]+$/;
const CODIGO_MESSAGE = "El código solo puede tener letras, números y guiones";

const idField = (nombre: string) =>
  z
    .number({ error: `${nombre} es obligatorio y debe ser un número` })
    .int(`${nombre} debe ser un entero`)
    .positive(`${nombre} no es válido`);

/**
 * Valida los datos para registrar un activo.
 * - `descripcion`: obligatoria; la columna admite 250 caracteres.
 * - `codigoInventario`: no se puede modificar después (lo usa el QR).
 */
export const createAssetSchema = z.object({
  marcaId: idField("La marca"),
  categoriaId: idField("La categoría"),
  areaId: idField("El área"),
  codigoInventario: z
    .string()
    .trim()
    .min(1, "El código de inventario es obligatorio")
    .max(100, "El código de inventario es demasiado largo")
    .regex(CODIGO_REGEX, CODIGO_MESSAGE),

  fechaIngreso: z.iso.date("La fecha debe tener el formato YYYY-MM-DD"),
  descripcion: z
    .string()
    .trim()
    .min(1, "La descripción es obligatoria")
    .max(250, "La descripción no puede superar los 250 caracteres"),
  estado: z.enum(ESTADOS).default("operativo"),
});

/**
 * Datos descriptivos editables. Área y estado cambian solo mediante
 * traslados, mantenimientos y bajas, para conservar el historial.
 */
export const updateAssetSchema = createAssetSchema
  .pick({
    marcaId: true,
    categoriaId: true,
    fechaIngreso: true,
    descripcion: true,
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Debes enviar al menos un campo para actualizar",
    path: ["body"],
  });

/**
 * Estados que se pueden fijar a mano. `mantenimiento` queda fuera porque
 * solo cambia al abrir o cerrar un mantenimiento.
 */
export const updateAssetStatusSchema = z.object({
  estado: z.enum(["operativo", "fuera_de_servicio"], {
    error: "El estado debe ser 'operativo' o 'fuera_de_servicio'",
  }),
});

/** Filtros de listado (query string). */
export const listAssetsQuerySchema = z.object({
  q: z.string().trim().optional(),
  estado: z.enum(ESTADOS).optional(),
  areaId: z.coerce.number().int().positive().optional(),
  asignacion: z.enum(["asignado", "libre"]).optional(),
});

/** Datos para dar de baja un activo. El motivo queda en el registro. */
export const decommissionAssetSchema = z.object({
  motivo: z
    .string()
    .trim()
    .min(1, "El motivo de la baja es obligatorio")
    .max(250, "El motivo no puede superar los 250 caracteres"),
});

/** Parámetro de ruta para consultar por código. */
export const assetCodeParamSchema = z.object({
  codigo: z.string().trim().min(1).max(100).regex(CODIGO_REGEX, CODIGO_MESSAGE),
});

export type CreateAssetInput = z.infer<typeof createAssetSchema>;

export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
export type UpdateAssetStatusInput = z.infer<typeof updateAssetStatusSchema>;

export type DecommissionAssetInput = z.infer<typeof decommissionAssetSchema>;

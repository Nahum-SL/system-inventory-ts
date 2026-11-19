import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildAreaOverview } from "../../src/modules/reports/utils/area-overview-builder.js";
import type { AreaAssetRow } from "../../src/modules/reports/reports.types.js";
import { logger } from "../../src/shared/utils/logger.js";

const item = (patch: Partial<AreaAssetRow>): AreaAssetRow => ({
  id: 1,
  areaId: 1,
  codigoInventario: "INV-0001",
  descripcion: "Item",
  marcaNombre: "Bosch",
  categoriaNombre: "Herramientas",
  estado: "operativo",
  imagenArchivo: null,
  responsable: null,
  ...patch,
});

describe("buildAreaOverview", () => {
  const warn = vi.spyOn(logger, "warn");

  beforeEach(() => warn.mockImplementation(() => undefined));
  afterEach(() => warn.mockReset());

  const areas = [
    { id: 1, nombre: "Almacén" },
    { id: 2, nombre: "Ventas" },
  ];

  it("derives counts from the grouped items", () => {
    const { areas: result, totals } = buildAreaOverview(areas, [
      item({ id: 1 }), // operational, free        -> disponible
      item({ id: 2, responsable: "Torres Ana" }), // operational, assigned -> asignado
      item({ id: 3, estado: "mantenimiento" }), // in maintenance, free    -> not disponible
      item({ id: 4, estado: "fuera_de_servicio" }),
    ]);

    expect(result[0]).toMatchObject({
      id: 1,
      total: 4,
      operativos: 2,
      enMantenimiento: 1,
      fueraDeServicio: 1,
      asignados: 1,
      disponibles: 1,
    });
    expect(totals).toEqual({
      total: 4,
      operativos: 2,
      enMantenimiento: 1,
      fueraDeServicio: 1,
      asignados: 1,
      disponibles: 1,
    });
  });

  it("returns every area, in the given order, even without assets", () => {
    const { areas: result } = buildAreaOverview(areas, [item({ areaId: 1 })]);

    expect(result.map((a) => a.nombre)).toEqual(["Almacén", "Ventas"]);
    expect(result[1]).toMatchObject({ total: 0, activos: [] });
  });

  it("strips areaId from nested items", () => {
    const { areas: result } = buildAreaOverview(areas, [item({ areaId: 2 })]);

    expect(result[1]!.activos).toHaveLength(1);
    expect(result[1]!.activos[0]).not.toHaveProperty("areaId");
  });

  it("skips an asset whose area is unknown and warns", () => {
    const { areas: result, totals } = buildAreaOverview(areas, [
      item({ id: 1, areaId: 1 }),
      item({ id: 2, areaId: 99 }),
    ]);

    expect(result.flatMap((a) => a.activos.map((i) => i.id))).toEqual([1]);
    expect(totals.total).toBe(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("handles no areas and no assets", () => {
    expect(buildAreaOverview([], [])).toEqual({
      totals: {
        total: 0,
        operativos: 0,
        enMantenimiento: 0,
        fueraDeServicio: 0,
        asignados: 0,
        disponibles: 0,
      },
      areas: [],
    });
  });
});

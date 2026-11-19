import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  mapAreaAssetRows,
  mapAreaRows,
} from "../../src/modules/reports/utils/area-overview-mapper.js";
// Util
import { logger } from "../../src/shared/utils/logger.js";

const asset = {
  id: 1,
  areaId: 2,
  codigoInventario: "INV-0001",
  descripcion: "Taladro percutor",
  marcaNombre: "Bosch",
  categoriaNombre: "Herramientas",
  estado: "operativo",
  imagenArchivo: null,
  responsable: null,
};

describe("area overview mappers", () => {
  const warn = vi.spyOn(logger, "warn");

  beforeEach(() => warn.mockImplementation(() => undefined));
  afterEach(() => warn.mockReset());

  describe("mapAreaRows", () => {
    it("maps valid rows and coerces numeric ids", () => {
      expect(mapAreaRows([{ id: "3", nombre: " Ventas " }])).toEqual([
        { id: 3, nombre: "Ventas" },
      ]);
      expect(warn).not.toHaveBeenCalled();
    });

    it.each([
      ["null name", { id: 2, nombre: null }],
      ["blank name", { id: 2, nombre: "  " }],
      ["zero id", { id: 0, nombre: "X" }],
      ["missing id", { nombre: "X" }],
    ])("skips a corrupted row (%s) and warns without throwing", (_l, bad) => {
      const rows = mapAreaRows([{ id: 1, nombre: "A" }, bad, { id: 3, nombre: "C" }]);

      expect(rows.map((r) => r.id)).toEqual([1, 3]);
      expect(warn).toHaveBeenCalledTimes(1);
    });
  });

  describe("mapAreaAssetRows", () => {
    it("maps valid rows, keeping null image and responsible", () => {
      expect(mapAreaAssetRows([asset])).toEqual([asset]);
      expect(warn).not.toHaveBeenCalled();
    });

    it.each([
      ["null code", { codigoInventario: null }],
      ["blank brand", { marcaNombre: " " }],
      ["unknown status", { estado: "roto" }],
      ["missing status", { estado: undefined }],
      ["non-numeric area", { areaId: "abc" }],
      ["empty image name", { imagenArchivo: "" }],
      ["missing responsible", { responsable: undefined }],
    ])("skips a corrupted row (%s) and warns without throwing", (_l, patch) => {
      const rows = mapAreaAssetRows([
        { ...asset, id: 1 },
        { ...asset, id: 2, ...patch },
        { ...asset, id: 3 },
      ]);

      expect(rows.map((r) => r.id)).toEqual([1, 3]);
      expect(warn).toHaveBeenCalledTimes(1);
    });

    it("drops duplicated ids and warns once per duplicate", () => {
      const rows = mapAreaAssetRows([asset, { ...asset }, { ...asset, id: 2 }]);

      expect(rows.map((r) => r.id)).toEqual([1, 2]);
      expect(warn).toHaveBeenCalledTimes(1);
    });

    it("logs ids and failing paths but never row values", () => {
      mapAreaAssetRows([{ ...asset, id: 9, estado: "roto" }]);

      const [message, context] = warn.mock.calls[0]!;
      expect(message).toMatch(/corrupted/i);
      expect(context).toMatchObject({ entity: "asset", id: 9 });
      expect(JSON.stringify(context)).toContain("estado");
      expect(JSON.stringify(context)).not.toContain("Taladro");
      expect(JSON.stringify(context)).not.toContain("INV-0001");
    });

    it("keeps going when every row is corrupted", () => {
      expect(mapAreaAssetRows([{}, { id: 1 }])).toEqual([]);
      expect(warn).toHaveBeenCalledTimes(2);
    });
  });
});
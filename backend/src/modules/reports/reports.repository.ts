import db from "../../database/knex.js";
import { escapeLike } from "../../shared/utils/escapeLike.js";
import { searchTerms } from "../../shared/utils/maxSearchTerm.js";
// TYPES
import type {
  AreaOverviewFilters,
  CountByName,
  DashboardTotals,
  ExportRange,
  MaintenanceExportRow,
  MovementExportRow,
  OpenAssignmentInfo,
  RecentMovement,
} from "./reports.types.js";

type Row = Record<string, unknown>;

/**
 * Consultas de solo lectura para el dashboard. Los activos dados de baja
 * (`eliminado = 1`) no entran en los totales ni en los conteos por catálogo.
 */
export class ReportsRepository {
  async getTotals(): Promise<DashboardTotals> {
    const openAssignmentFor = db("asignaciones as asi")
      .select(db.raw("1"))
      .whereRaw("asi.activo_id = a.id")
      .whereNull("asi.fecha_fin");

    const [byStatus, assigned, available, decommissioned] = await Promise.all([
      db("activos as a")
        .where("a.eliminado", false)
        .select("a.estado")
        .count({ total: "*" })
        .groupBy("a.estado"),
      db("asignaciones as asi")
        .innerJoin("activos as a", "a.id", "asi.activo_id")
        .where("a.eliminado", false)
        .whereNull("asi.fecha_fin")
        .count({ total: "*" })
        .first(),
      db("activos as a")
        .where("a.eliminado", false)
        .where("a.estado", "operativo")
        .whereNotExists(openAssignmentFor)
        .count({ total: "*" })
        .first(),
      db("activos").where({ eliminado: true }).count({ total: "*" }).first(),
    ]);

    const counts = new Map(
      (byStatus as Row[]).map((r) => [String(r.estado), Number(r.total)]),
    );
    const total = [...counts.values()].reduce((sum, n) => sum + n, 0);

    return {
      total,
      operativos: counts.get("operativo") ?? 0,
      enMantenimiento: counts.get("mantenimiento") ?? 0,
      fueraDeServicio: counts.get("fuera_de_servicio") ?? 0,
      asignados: Number((assigned as Row | undefined)?.total ?? 0),
      disponibles: Number((available as Row | undefined)?.total ?? 0),
      dadosDeBaja: Number((decommissioned as Row | undefined)?.total ?? 0),
    };
  }

  /** Cuenta activos por catálogo, incluyendo los que tienen 0 (LEFT JOIN). */
  private async countByCatalog(
    table: "areas" | "categorias",
    foreignKey: "area_id" | "categoria_id",
  ): Promise<CountByName[]> {
    const rows = await db(`${table} as c`)
      .leftJoin("activos as a", function () {
        this.on(`a.${foreignKey}`, "c.id").andOnVal("a.eliminado", "=", 0);
      })
      .select({ id: "c.id", nombre: "c.nombre" })
      .count({ total: "a.id" })
      .groupBy("c.id", "c.nombre")
      .orderBy([
        { column: "total", order: "desc" },
        { column: "c.nombre", order: "asc" },
      ]);

    return (rows as Row[]).map((r) => ({
      id: Number(r.id),
      nombre: String(r.nombre),
      total: Number(r.total),
    }));
  }

  countByArea(): Promise<CountByName[]> {
    return this.countByCatalog("areas", "area_id");
  }

  countByCategory(): Promise<CountByName[]> {
    return this.countByCatalog("categorias", "categoria_id");
  }

  async findRecentMovements(limit = 5): Promise<RecentMovement[]> {
    const rows = await db("movimientos as mv")
      .innerJoin("activos as a", "a.id", "mv.activo_id")
      .leftJoin("areas as origen", "origen.id", "mv.area_origen_id")
      .innerJoin("areas as destino", "destino.id", "mv.area_destino_id")
      .innerJoin("usuarios as u", "u.id", "mv.usuario_id")
      .select({
        id: "mv.id",
        codigoInventario: "a.codigo_inventario",
        areaOrigenNombre: "origen.nombre",
        areaDestinoNombre: "destino.nombre",
        username: "u.username",
        fechaMovimiento: "mv.fecha_movimiento",
      })
      .where("a.eliminado", false)
      .orderBy("mv.fecha_movimiento", "desc")
      .orderBy("mv.id", "desc")
      .limit(limit);

    return (rows as Row[]).map((r) => ({
      id: Number(r.id),
      codigoInventario: String(r.codigoInventario),
      areaOrigenNombre:
        r.areaOrigenNombre == null ? null : String(r.areaOrigenNombre),
      areaDestinoNombre: String(r.areaDestinoNombre),
      username: String(r.username),
      fechaMovimiento: String(r.fechaMovimiento),
    }));
  }

  // TABLE ADMIN DASHBOARD
  async findAreaRows(areaId?: number): Promise<Row[]> {
    const query = db("areas").select("id", "nombre").orderBy("nombre", "asc");
    if (areaId) query.where("id", areaId);

    return (await query) as Row[];
  }

  /** Live assets with brand, category and current holder; every filter is optional. */
  async findAreaAssetRows(filters: AreaOverviewFilters): Promise<Row[]> {
    const holder = "CONCAT_WS(' ', p.apellidos, p.nombres)";

    const query = db("activos as a")
      .innerJoin("marcas as m", "m.id", "a.marca_id")
      .innerJoin("categorias as c", "c.id", "a.categoria_id")
      .leftJoin("asignaciones as asi", function () {
        this.on("asi.activo_id", "a.id").andOnNull("asi.fecha_fin");
      })
      .leftJoin("personas as p", "p.id", "asi.persona_id")
      .where("a.eliminado", false)
      .select({
        id: "a.id",
        areaId: "a.area_id",
        codigoInventario: "a.codigo_inventario",
        descripcion: "a.descripcion",
        marcaNombre: "m.nombre",
        categoriaNombre: "c.nombre",
        estado: "a.estado",
        imagenArchivo: "a.imagen_archivo",
        responsable: db.raw(`NULLIF(${holder}, '')`),
      })
      .orderBy("a.codigo_inventario", "asc");

    if (filters.areaId) query.where("a.area_id", filters.areaId);
    if (filters.categoriaId) query.where("a.categoria_id", filters.categoriaId);
    if (filters.estado) query.where("a.estado", filters.estado);

    // Every term must match somewhere (AND of ORs), so word order does not matter.
    for (const term of searchTerms(filters.q)) {
      const like = `%${escapeLike(term)}%`;
      query.where((qb) =>
        qb
          .where("a.codigo_inventario", "like", like)
          .orWhere("a.descripcion", "like", like)
          .orWhere("m.nombre", "like", like)
          .orWhereRaw(`${holder} LIKE ?`, [like]),
      );
    }

    return (await query) as Row[];
  }

  /** Todas las asignaciones abiertas, indexadas por activo. */
  async findOpenAssignments(): Promise<Map<number, OpenAssignmentInfo>> {
    const rows = await db("asignaciones as asi")
      .innerJoin("personas as p", "p.id", "asi.persona_id")
      .innerJoin("cargos as c", "c.id", "asi.cargo_id")
      .select({
        activoId: "asi.activo_id",
        nombres: "p.nombres",
        apellidos: "p.apellidos",
        cargo: "c.nombre",
        desde: "asi.fecha_inicio",
      })
      .whereNull("asi.fecha_fin");

    return new Map(
      (rows as Row[]).map((r) => [
        Number(r.activoId),
        {
          responsable: `${String(r.apellidos)}, ${String(r.nombres)}`,
          cargo: String(r.cargo),
          desde: String(r.desde).slice(0, 10),
        },
      ]),
    );
  }

  /** Historial de traslados (incluye activos dados de baja). */
  async findMovementsForExport(
    range: ExportRange,
  ): Promise<MovementExportRow[]> {
    const query = db("movimientos as mv")
      .innerJoin("activos as a", "a.id", "mv.activo_id")
      .leftJoin("areas as origen", "origen.id", "mv.area_origen_id")
      .innerJoin("areas as destino", "destino.id", "mv.area_destino_id")
      .innerJoin("usuarios as u", "u.id", "mv.usuario_id")
      .select({
        fecha: "mv.fecha_movimiento",
        codigo: "a.codigo_inventario",
        descripcion: "a.descripcion",
        origen: "origen.nombre",
        destino: "destino.nombre",
        usuario: "u.username",
        motivo: "mv.motivo",
      })
      .orderBy("mv.fecha_movimiento", "desc")
      .orderBy("mv.id", "desc");

    if (range.desde)
      query.where("mv.fecha_movimiento", ">=", `${range.desde} 00:00:00`);
    if (range.hasta)
      query.whereRaw("mv.fecha_movimiento < DATE_ADD(?, INTERVAL 1 DAY)", [
        range.hasta,
      ]);

    return ((await query) as Row[]).map((r) => ({
      fecha: String(r.fecha),
      codigo: String(r.codigo),
      descripcion: String(r.descripcion),
      origen: r.origen == null ? null : String(r.origen),
      destino: String(r.destino),
      usuario: String(r.usuario),
      motivo: r.motivo == null ? null : String(r.motivo),
    }));
  }

  /** Historial de mantenimientos (incluye activos dados de baja). */
  async findMaintenanceForExport(
    range: ExportRange,
  ): Promise<MaintenanceExportRow[]> {
    const query = db("mantenimientos as m")
      .innerJoin("activos as a", "a.id", "m.activo_id")
      .select({
        codigo: "a.codigo_inventario",
        descripcion: "a.descripcion",
        tipo: "m.tipo",
        fecha: "m.fecha",
        fechaFin: "m.fecha_fin",
        detalle: "m.descripcion",
        observaciones: "m.observaciones",
      })
      .orderBy("m.fecha", "desc")
      .orderBy("m.id", "desc");

    if (range.desde) query.where("m.fecha", ">=", range.desde);
    if (range.hasta) query.where("m.fecha", "<=", range.hasta);

    return ((await query) as Row[]).map((r) => ({
      codigo: String(r.codigo),
      descripcion: String(r.descripcion),
      tipo: String(r.tipo),
      fecha: String(r.fecha).slice(0, 10),
      fechaFin: r.fechaFin == null ? null : String(r.fechaFin).slice(0, 10),
      detalle: String(r.detalle),
      observaciones: r.observaciones == null ? null : String(r.observaciones),
    }));
  }
}

export const reportsRepository = new ReportsRepository();

import type { AssetStatus } from "../assets/assets.types.js";

export interface DashboardTotals {
  total: number;
  operativos: number;
  enMantenimiento: number;
  fueraDeServicio: number;
  asignados: number;
  /** Operativos y sin asignación abierta. */
  disponibles: number;
  dadosDeBaja: number;
}

export interface CountByName {
  id: number;
  nombre: string;
  total: number;
}

export interface RecentMovement {
  id: number;
  codigoInventario: string;
  areaOrigenNombre: string | null;
  areaDestinoNombre: string;
  username: string;
  fechaMovimiento: string;
}

export interface ExportRange {
  desde?: string;
  hasta?: string;
}

export interface OpenAssignmentInfo {
  responsable: string;
  cargo: string;
  desde: string;
}

export interface MovementExportRow {
  fecha: string;
  codigo: string;
  descripcion: string;
  origen: string | null;
  destino: string;
  usuario: string;
  motivo: string | null;
}

export interface MaintenanceExportRow {
  codigo: string;
  descripcion: string;
  tipo: string;
  fecha: string;
  fechaFin: string | null;
  detalle: string;
  observaciones: string | null;
}

export interface CsvFile {
  filename: string;
  content: string;
}

export interface DashboardSummary {
  totals: DashboardTotals;
  byArea: CountByName[];
  byCategory: CountByName[];
  recentMovements: RecentMovement[];
}


// =============================
// AREAS OVERVIEW (TABLE)
// =============================
export interface AreaOverviewFilters {
  q?: string;
  areaId?: number;
  categoriaId?: number;
  estado?: AssetStatus;
}

export interface AreaAssetCounts {
  total: number;
  operativos: number;
  enMantenimiento: number;
  fueraDeServicio: number;
  asignados: number;
  /** Operational and without an open assignment. */
  disponibles: number;
}

export interface AreaRef {
  id: number;
  nombre: string;
}

export interface AreaAssetItem {
  id: number;
  codigoInventario: string;
  descripcion: string;
  marcaNombre: string;
  categoriaNombre: string;
  estado: AssetStatus;
  imagenArchivo: string | null;
  /** Current holder ("Apellidos Nombres"); null when there is no open assignment. */
  responsable: string | null;
}


/** Repository output: the item plus the area it belongs to. */
export interface AreaAssetRow extends AreaAssetItem {
  areaId: number;
}

export interface AreaOverviewRow extends AreaAssetCounts, AreaRef {
  activos: AreaAssetItem[];
}

export interface AreasOverview {
  totals: AreaAssetCounts;
  areas: AreaOverviewRow[];
}
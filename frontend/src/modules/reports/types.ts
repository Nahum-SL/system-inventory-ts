import type { LucideIcon } from "lucide-react";

export interface DashboardTotals {
  total: number;
  operativos: number;
  enMantenimiento: number;
  fueraDeServicio: number;
  asignados: number;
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

export interface DashboardStats {
  activos: number;
  operativo: number;
  asignados: number;
  en_mantenimiento: number;
  fuera_de_servicio: number;
  disponibles: number;
  // chartData: DashboardChartItem[];
}

export interface KpiItemConfig {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  bg: string;
  bgHover?: string;
  link: string;
}

export interface AssetExportFilters {
  q?: string;
  estado?: string;
  asignacion?: string;
}

export interface DateRange {
  desde?: string;
  hasta?: string;
}

// ======================================
// GRAFICOS DE DISTRIBUCION DE ACTIVOS
// ======================================
export interface AreaDistribution {
  id: number;
  nombre: string;
  total: number;
  categorias: CountByName[];
}

export interface DistributionSummary {
  total: number;
  /** Leyenda global, de mayor a menor. */
  categorias: CountByName[];
  areas: AreaDistribution[];
}

export interface DashboardSummary {
  totals: DashboardTotals;
  recentMovements: RecentMovement[];
}
// ==============================================
// GRAFICO DE LA TABLA EN EL ADMIN DASHBOARD
// ==============================================
export type AreaOverviewStatus =
  | "operativo"
  | "mantenimiento"
  | "fuera_de_servicio";

export interface AreaOverviewFilters {
  q?: string;
  areaId?: number;
  categoriaId?: number;
  estado?: AreaOverviewStatus;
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

export interface AreaAssetItem {
  id: number;
  codigoInventario: string;
  descripcion: string;
  marcaNombre: string;
  categoriaNombre: string;
  estado: AreaOverviewStatus;
  imagenArchivo: string | null;
  /** Current holder ("Apellidos Nombres"); null when there is no open assignment. */
  responsable: string | null;
}

export interface AreaOverviewRow extends AreaAssetCounts {
  id: number;
  nombre: string;
  activos: AreaAssetItem[];
}

export interface AreasOverview {
  totals: AreaAssetCounts;
  areas: AreaOverviewRow[];
}

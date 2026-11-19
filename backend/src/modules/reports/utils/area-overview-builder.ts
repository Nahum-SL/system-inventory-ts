import { logger } from "../../../shared/utils/logger.js";

import type {
  AreaAssetCounts,
  AreaAssetItem,
  AreaAssetRow,
  AreaOverviewRow,
  AreaRef,
  AreasOverview,
} from "../reports.types.js";

const emptyCounts = (): AreaAssetCounts => ({
  total: 0,
  operativos: 0,
  enMantenimiento: 0,
  fueraDeServicio: 0,
  asignados: 0,
  disponibles: 0,
});

/** `disponibles` = operational and without an open assignment (same rule as the dashboard). */
function tally(counts: AreaAssetCounts, item: AreaAssetItem): void {
  counts.total += 1;

  if (item.estado === "operativo") counts.operativos += 1;
  else if (item.estado === "mantenimiento") counts.enMantenimiento += 1;
  else counts.fueraDeServicio += 1;

  if (item.responsable !== null) counts.asignados += 1;
  else if (item.estado === "operativo") counts.disponibles += 1;
}

/**
 * Groups already-validated assets under their area. Every area is returned (even with
 * no assets) so the client keeps a stable list; counts are derived from the same items
 * that are returned, so they can never disagree with the list.
 */
export function buildAreaOverview(
  areas: readonly AreaRef[],
  items: readonly AreaAssetRow[],
): AreasOverview {
  const groups = new Map<number, AreaOverviewRow>(
    areas.map((area) => [
      area.id,
      { id: area.id, nombre: area.nombre, ...emptyCounts(), activos: [] },
    ]),
  );
  const totals = emptyCounts();

  for (const { areaId, ...item } of items) {
    const group = groups.get(areaId);

    if (!group) {
      logger.warn("Skipping asset with unknown area", {
        source: "reports.areasOverview",
        entity: "asset",
        id: item.id,
        areaId,
      });
      continue;
    }

    group.activos.push(item);
    tally(group, item);
    tally(totals, item);
  }

  return { totals, areas: [...groups.values()] };
}

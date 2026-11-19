import AccordionItem from "@/shared/components/ui/Accordion";
// ATOMIC COMPONENTS
import Card from "@/shared/components/ui/Card";
// LIB
import { plural } from "@/shared/lib/plural";
// ---- THEMES
import { STATUS_STYLES } from "@/shared/lib/themes/status-theme";
// UTILS
import { cn } from "@/shared/lib/utils";
// TYPES
import type { AreaOverviewRow } from "../../types";
// CARD COMPONENT
import AreaAssetRow from "./AreaAssetRow";

const PILL =
  "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium tabular-nums";

/**
 * Status pills only when there is something to report, plus neutral custody numbers.
 * Colors match StatusBadge, so amber/red always mean maintenance/out of service.
 */
function AreaIndicators({ area }: { area: AreaOverviewRow }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
      {area.operativos > 0 && (
        <span className={cn(PILL, STATUS_STYLES.OPERATIVO)}>
          {plural(area.operativos, "operativo")}
        </span>
      )}
      {area.enMantenimiento > 0 && (
        <span className={cn(PILL, STATUS_STYLES.MANTENIMIENTO)}>
          {area.enMantenimiento} en mantenimiento
        </span>
      )}
      {area.fueraDeServicio > 0 && (
        <span className={cn(PILL, STATUS_STYLES.INOPERATIVO)}>
          {area.fueraDeServicio} fuera de servicio
        </span>
      )}
      <span className="text-xs text-slate-500 dark:text-slate-400">
        {plural(area.asignados, "asignado")} ·{" "}
        {plural(area.disponibles, "disponible")}
      </span>
    </span>
  );
}

interface Props {
  area: AreaOverviewRow;
  open: boolean;
  onToggle: () => void;
  /** Base route of the asset detail, e.g. "/admin/activos". */
  assetsPath: string;
}

export default function AreaGroupCard({
  area,
  open,
  onToggle,
  assetsPath,
}: Props) {
  return (
    <Card padded={false} className="overflow-hidden">
      <AccordionItem
        id={`area-${area.id}`}
        open={open}
        onToggle={onToggle}
        title={
          <>
            <span className="wrap-break-word text-base font-semibold text-slate-900 dark:text-slate-100">
              {area.nombre}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-gray-800 dark:text-slate-300">
              {plural(area.total, "activo")}
            </span>
          </>
        }
        aside={<AreaIndicators area={area} />}
      >
        <ul className="space-y-2.5 border-t border-slate-100 bg-slate-50/60 p-3 dark:border-gray-800 dark:bg-gray-950/30 sm:p-4">
          {area.activos.map((item) => (
            <li key={item.id}>
              <AreaAssetRow
                item={item}
                to={`${assetsPath}/${encodeURIComponent(item.codigoInventario)}`}
              />
            </li>
          ))}
        </ul>
      </AccordionItem>
    </Card>
  );
}

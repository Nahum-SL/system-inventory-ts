import { SearchX } from "lucide-react";
import { cn } from "@/shared/lib/utils";
// ATOMIC COMPONENTS
import { EmptyState } from "@/shared/components/ui/states/EmptyState";
import { Table, type TableColumn } from "@/shared/components/ui/tables/Table";
import { TableCell } from "@/shared/components/ui/tables/TableCell";
import { TableRow } from "@/shared/components/ui/tables/TableRow";
import { STATUS_STYLES } from "@/shared/lib/themes/status-theme";
// TYPES
import type { AreasOverview } from "@/modules/reports/types";

const COLUMNS: TableColumn[] = [
  { label: "Área" },
  { label: "Total", align: "right" },
  { label: "Operativos", align: "right" },
  { label: "En mantenimiento", align: "right" },
  { label: "Fuera de servicio", align: "right" },
  { label: "Asignados", align: "right" },
  { label: "Disponibles", align: "right" },
];

const TONES = {
  ok: STATUS_STYLES.OPERATIVO,
  warn: STATUS_STYLES.MANTENIMIENTO,
  bad: STATUS_STYLES.INOPERATIVO,
} as const;

/**
 * Zero is rendered as a muted dash so non-zero values stand out. The column header
 * carries the meaning, so color is never the only signal.
 */
function Count({ value, tone }: { value: number; tone?: keyof typeof TONES }) {
  if (value === 0) {
    return (
      <>
        <span aria-hidden="true" className="text-slate-300 dark:text-gray-600">
          –
        </span>
        <span className="sr-only">0</span>
      </>
    );
  }

  if (!tone) return <span className="tabular-nums">{value}</span>;

  return (
    <span
      className={cn(
        "inline-flex min-w-8 justify-center rounded-full border px-2 py-0.5",
        "text-xs font-semibold tabular-nums",
        TONES[tone],
      )}
    >
      {value}
    </span>
  );
}

interface Props {
  data: AreasOverview | undefined;
  isPending: boolean;
  hasFilters: boolean;
}

export default function AreaOverviewTable({ data, isPending, hasFilters }: Props) {
  const areas = data?.areas ?? [];
  const totals = data?.totals;

  return (
    <Table
      caption="Activos por área y estado"
      headers={COLUMNS}
      isLoading={isPending}
      isEmpty={!isPending && areas.length === 0}
      emptyComponent={
        <EmptyState
          icon={SearchX}
          title={hasFilters ? "Sin resultados" : "Aún no hay áreas"}
          description={
            hasFilters
              ? "Ninguna área coincide con los filtros aplicados."
              : "Cuando registres áreas, aparecerán aquí con sus activos."
          }
        />
      }
      footer={
        totals && (
          <tr>
            <th scope="row" className="px-4 py-3 text-left text-sm font-semibold">
              Total
            </th>
            {[
              totals.total,
              totals.operativos,
              totals.enMantenimiento,
              totals.fueraDeServicio,
              totals.asignados,
              totals.disponibles,
            ].map((value, index) => (
              <td
                key={COLUMNS[index + 1]!.label}
                className="px-4 py-3 text-right text-sm font-semibold tabular-nums"
              >
                {value}
              </td>
            ))}
          </tr>
        )
      }
    >
      {areas.map((area) => (
        <TableRow key={area.id}>
          <TableCell className="font-medium text-slate-900 dark:text-slate-100">
            {area.nombre}
          </TableCell>
          <TableCell align="right" className="font-semibold">
            <Count value={area.total} />
          </TableCell>
          <TableCell align="right">
            <Count value={area.operativos} tone="ok" />
          </TableCell>
          <TableCell align="right">
            <Count value={area.enMantenimiento} tone="warn" />
          </TableCell>
          <TableCell align="right">
            <Count value={area.fueraDeServicio} tone="bad" />
          </TableCell>
          <TableCell align="right">
            <Count value={area.asignados} />
          </TableCell>
          <TableCell align="right">
            <Count value={area.disponibles} />
          </TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
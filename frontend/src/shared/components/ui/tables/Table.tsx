import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { LoadingState } from "../states/LoadingState";
import { EmptyState } from "../states/EmptyState";

type Align = "left" | "right" | "center";

export interface TableColumn {
  label: string;
  align?: Align;
}

const ALIGN: Record<Align, string> = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
};

interface TableProps {
  /** Plain strings keep the legacy layout (last column right-aligned). */
  headers: Array<string | TableColumn>;
  children: ReactNode;
  /** Visually hidden; gives screen readers the table's purpose. */
  caption?: string;
  /** Rendered inside <tfoot> (e.g. a totals row) when there are rows to show. */
  footer?: ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  loadingComponent?: ReactNode;
  emptyComponent?: ReactNode;
  className?: string;
}

export function Table({
  headers,
  children,
  caption,
  footer,
  isLoading = false,
  isEmpty = false,
  loadingComponent,
  emptyComponent,
  className,
}: TableProps) {
  const columns = headers.map(
    (header, index): Required<TableColumn> =>
      typeof header === "string"
        ? { label: header, align: index === headers.length - 1 ? "right" : "left" }
        : { label: header.label, align: header.align ?? "left" },
  );
  const colSpan = columns.length;

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm",
        "dark:border-gray-700 dark:bg-gray-900",
        className,
      )}
    >
      <table className="w-full border-collapse text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}

        <thead className="border-b border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30">
          <tr>
            {columns.map((column, index) => (
              <th
                key={`${column.label}-${index}`}
                scope="col"
                className={cn(
                  "px-4 py-3 text-xs font-semibold uppercase tracking-wider",
                  "text-amber-900 dark:text-amber-300",
                  ALIGN[column.align],
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-sm dark:divide-gray-800">
          {isLoading ? (
            <tr>
              <td colSpan={colSpan} className="px-6 py-4">
                {loadingComponent ?? <LoadingState />}
              </td>
            </tr>
          ) : isEmpty ? (
            <tr>
              <td colSpan={colSpan} className="px-6 py-4">
                {emptyComponent ?? (
                  <EmptyState
                    icon={AlertCircle}
                    title="No hay registros disponibles"
                    description="Parece que aún no se ha agregado ningún elemento a esta sección."
                  />
                )}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>

        {footer && !isLoading && !isEmpty && (
          <tfoot className="border-t-2 border-amber-200 bg-amber-50/60 text-slate-900 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-slate-100">
            {footer}
          </tfoot>
        )}
      </table>
    </div>
  );
}
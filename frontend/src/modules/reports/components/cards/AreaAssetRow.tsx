import { ChevronRight, UserRound } from "lucide-react";
import { Link } from "react-router";

import { AssetThumb, StatusBadge } from "@/modules/assets";
import { titleCase } from "@/shared/lib/date/format";
import { cn } from "@/shared/lib/utils";

import type { AreaAssetItem } from "../../types";

interface Props {
  item: AreaAssetItem;
  /** Detail route of the asset, already encoded. */
  to: string;
}

export default function AreaAssetRow({ item, to }: Props) {
  return (
    <Link
      to={to}
      aria-label={`Ver activo ${item.codigoInventario}: ${item.descripcion}`}
      className={cn(
        "group flex min-w-0 items-center gap-3 rounded-xl border p-3 sm:gap-4 sm:p-3.5",
        "border-slate-200 bg-white",
        "transition-[border-color,background-color] duration-200",
        "hover:border-amber-300 hover:bg-amber-50/40",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500",
        "dark:border-gray-700 dark:bg-gray-900",
        "dark:hover:border-amber-800 dark:hover:bg-gray-800/70",
      )}
    >
      <AssetThumb asset={item} size="sm" />

      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
            {item.codigoInventario}
          </span>
          <span aria-hidden="true">•</span>
          <span>
            {item.marcaNombre} · {item.categoriaNombre}
          </span>
        </p>

        <h4
          className={cn(
            "mt-0.5 wrap-break-word text-sm font-semibold leading-5 transition-colors",
            "text-slate-900 group-hover:text-amber-700",
            "dark:text-slate-100 dark:group-hover:text-amber-300",
          )}
        >
          {item.descripcion}
        </h4>

        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <UserRound size={13} aria-hidden="true" className="shrink-0" />
          {item.responsable ? (
            <span>
              Responsable:{" "}
              <strong className="font-medium text-slate-700 dark:text-slate-200">
                {titleCase(item.responsable)}
              </strong>
            </span>
          ) : (
            <span>Sin responsable</span>
          )}
        </p>

        {/* Mobile: the status goes under the text so it never squeezes it */}
        <div className="mt-2 sm:hidden">
          <StatusBadge estado={item.estado} />
        </div>
      </div>

      {/* Desktop: status and chevron on the right */}
      <div className="hidden shrink-0 items-center gap-2 sm:flex">
        <StatusBadge estado={item.estado} />
        <ChevronRight
          size={18}
          aria-hidden="true"
          className={cn(
            "text-slate-400 transition-transform dark:text-slate-500",
            "group-hover:translate-x-0.5 group-hover:text-amber-600 dark:group-hover:text-amber-400",
          )}
        />
      </div>
    </Link>
  );
}

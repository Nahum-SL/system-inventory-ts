import { useState } from "react";
import { Building2, RotateCcw, SearchX } from "lucide-react";
// ATOMIC COMPONENTS
import Button from "@/shared/components/ui/Buttons/button";
// ---- SEARCH
import SearchSelect, {
  type SearchSelectOption,
} from "@/shared/components/ui/form/SearchSelect";
import SearchInput from "@/shared/components/ui/inputs/SearchInput";
// ----- CHIP
import ChipGroup, {type ChipOption} from "@/shared/components/ui/ChiGroup";
// ----- UI
import Card from "@/shared/components/ui/Card";
// ----- STATES
import { EmptyState } from "@/shared/components/ui/states/EmptyState";
import { ErrorState } from "@/shared/components/ui/states/ErrorState";
import { LoadingState } from "@/shared/components/ui/states/LoadingState";
// HOOKS
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useAreasOverview } from "../../hooks/useAreaOverview";
// UTILS
import { plural } from "@/shared/lib/plural";
import { cn } from "@/shared/lib/utils";
// COMPONENTS
// ---- MODULE CATALOGS
import { CategorySelect } from "@/modules/catalogs/components/select";
// ----------- CARDS
import AreaGroupCard from "./AreaGroupCard";
// TYPES
import type { AreaOverviewStatus } from "../../types";

const ESTADOS: SearchSelectOption[] = [
  { value: "", label: "Todos los estados" },
  { value: "operativo", label: "Operativos" },
  { value: "mantenimiento", label: "En mantenimiento" },
  { value: "fuera_de_servicio", label: "Fuera de servicio" },
];

const isEstado = (value: string): value is AreaOverviewStatus =>
  value === "operativo" ||
  value === "mantenimiento" ||
  value === "fuera_de_servicio";

const labelClass =
  "mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400";

const toId = (value: string): number | undefined =>
  value ? Number(value) : undefined;

interface Props {
  /** Base route of the asset detail, e.g. "/admin/activos". */
  assetsPath: string;
  className?: string;
}

export default function AreaOverviewCard({ assetsPath, className }: Props) {
  const [text, setText] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [estado, setEstado] = useState("");
  // View-only state: both operate on data already loaded, no extra request.
  const [areaFilter, setAreaFilter] = useState(""); // "" = all areas
  const [collapsed, setCollapsed] = useState<ReadonlySet<number>>(new Set()); // default: all open

  const q = useDebounce(text.trim(), 300);

  const { data, isPending, isPlaceholderData, error, refetch } =
    useAreasOverview({
      q: q || undefined,
      categoriaId: toId(categoriaId),
      estado: isEstado(estado) ? estado : undefined,
    });

  const areas = data?.areas ?? [];
  const withAssets = areas.filter((area) => area.activos.length > 0);
  const visible = areaFilter
    ? withAssets.filter((area) => String(area.id) === areaFilter)
    : withAssets;
  const shownAssets = visible.reduce((sum, area) => sum + area.total, 0);

  const allOpen = visible.every((area) => !collapsed.has(area.id));
  const allCollapsed = visible.every((area) => collapsed.has(area.id));

  const hasFilters = Boolean(text || categoriaId || estado || areaFilter);

  const areaOptions: ChipOption<string>[] = data
    ? [
        { value: "", label: "Todas", count: data.totals.total },
        ...areas.map((area) => ({
          value: String(area.id),
          label: area.nombre,
          count: area.total,
        })),
      ]
    : [];

  const toggle = (id: number) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectArea = (value: string) => {
    setAreaFilter(value);
    if (!value) return;

    // Choosing an area from the chips always reveals its content.
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.delete(Number(value));
      return next;
    });
  };

  const clear = () => {
    setText("");
    setCategoriaId("");
    setEstado("");
    setAreaFilter("");
  };

  return (
    <div className={cn("space-y-4", className)}>
      <Card className="space-y-5">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 dark:border-gray-700 dark:bg-gray-800 dark:text-slate-400">
              <Building2 size={20} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Activos por área
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Vista consolidada por ubicación, estado y responsable actual.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="min-h-9 px-3 text-xs"
              disabled={visible.length === 0 || allOpen}
              onClick={() => setCollapsed(new Set())}
            >
              Expandir todo
            </Button>
            <Button
              variant="secondary"
              className="min-h-9 px-3 text-xs"
              disabled={visible.length === 0 || allCollapsed}
              onClick={() =>
                setCollapsed(new Set(visible.map((area) => area.id)))
              }
            >
              Cerrar todo
            </Button>
          </div>
        </header>

        <div className="grid gap-3 md:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)]">
          <div className="min-w-0">
            <label htmlFor="overview-search" className={labelClass}>
              Buscar
            </label>
            <SearchInput
              id="overview-search"
              value={text}
              onChange={setText}
              placeholder="Código, descripción, marca o responsable…"
              className="rounded-xl"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="overview-category" className={labelClass}>
              Categoría
            </label>
            <CategorySelect
              id="overview-category"
              allLabel="Todas las categorías"
              value={categoriaId}
              onChange={setCategoriaId}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="overview-status" className={labelClass}>
              Estado
            </label>
            <SearchSelect
              id="overview-status"
              options={ESTADOS}
              value={estado}
              onChange={setEstado}
              placeholder="Todos los estados"
            />
          </div>
        </div>

        {data && (
          <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-gray-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Filtrar por área
              </span>

              {hasFilters && (
                <Button
                  variant="secondary"
                  className="min-h-9 px-3 text-xs"
                  onClick={clear}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Limpiar filtros
                </Button>
              )}
            </div>

            <ChipGroup
              label="Filtrar por área"
              options={areaOptions}
              value={areaFilter}
              onChange={selectArea}
            />
          </div>
        )}
      </Card>

      {data && visible.length > 0 && (
        <p
          aria-live="polite"
          className="px-1 text-sm text-slate-500 dark:text-slate-400"
        >
          <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {plural(shownAssets, "activo")}
          </span>{" "}
          en {plural(visible.length, "área")}
        </p>
      )}

      {error && !data ? (
        <Card>
          <ErrorState
            title="No se pudo cargar el resumen"
            description={error.message}
            onRetry={() => void refetch()}
          />
        </Card>
      ) : isPending ? (
        <Card>
          <LoadingState message="Cargando activos…" />
        </Card>
      ) : visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={SearchX}
            title={hasFilters ? "Sin resultados" : "Aún no hay activos"}
            description={
              hasFilters
                ? "No hay activos que coincidan con los filtros aplicados."
                : "Cuando registres activos, aparecerán aquí agrupados por área."
            }
          />
        </Card>
      ) : (
        <ul
          aria-busy={isPlaceholderData}
          className={cn(
            "space-y-4 transition-opacity",
            isPlaceholderData && "opacity-60",
          )}
        >
          {visible.map((area) => (
            <li key={area.id}>
              <AreaGroupCard
                area={area}
                open={!collapsed.has(area.id)}
                onToggle={() => toggle(area.id)}
                assetsPath={assetsPath}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

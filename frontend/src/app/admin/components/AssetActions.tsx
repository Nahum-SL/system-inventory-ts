import { useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeftRight,
  CirclePower,
  ClipboardEdit,
  RotateCcw,
  UserRoundPlus,
  Wrench,
  FileDown,
  type LucideIcon,
  Trash2,
} from "lucide-react";

// HOOKS SHARED
import { useFileDownload } from "@/shared/hooks/use-file-download";

// HOOKS MODULES REPORTS
import { downloadAssetSheet } from "@/modules/reports/api/export.api";

// COMPONENTES DE ACCIONES - MODULO ASSETS
import {
  AssignModal,
  ChangeStatusModal,
  CloseMaintenanceModal,
  DecommissionModal,
  EditAssetModal,
  MoveModal,
  OpenMaintenanceModal,
  ReturnAssignmentModal,
  type AssetCard,
} from "@/modules/assets";

// COMPONENTS UI / UX - ASSET ACTIONS
import type { ActionItem } from "@/shared/components/ui/actions/ExpandableActionGrid";
import ExpandableActionGrid from "@/shared/components/ui/actions/ExpandableActionGrid";
import ActionTile from "@/shared/components/ui/Buttons/ActionTittle";
import type { ActionTone } from "@/shared/lib/themes/action-theme";

type ActionId =
  | "status"
  | "open-maintenance"
  | "close-maintenance"
  | "move"
  | "assign"
  | "return"
  | "edit";

type ModalName = ActionId | "decommission" | null;

interface ActionDef {
  label: string;
  Icon: LucideIcon;
  disabledReason?: string;
}

export default function AssetActions({ asset }: { asset: AssetCard }) {
  const [modal, setModal] = useState<ModalName>(null);
  const navigate = useNavigate();

  const close = () => setModal(null);

  const assigned = Boolean(asset.asignacionActual);
  const inMaintenance = asset.estado === "mantenimiento";
  const hasOpenMaintenance = Boolean(asset.mantenimientoAbierto);

  const canAssign = asset.estado === "operativo" && !assigned;

  const sheet = useFileDownload(() =>
    downloadAssetSheet(asset.codigoInventario),
  );

  const defs: Record<ActionId, ActionDef> = {
    assign: {
      label: "Asignar",
      Icon: UserRoundPlus,
      disabledReason: canAssign
        ? undefined
        : "Solo se pueden asignar activos operativos.",
    },
    return: {
      label: "Registrar devolución",
      Icon: RotateCcw,
    },
    move: {
      label: "Trasladar",
      Icon: ArrowLeftRight,
    },
    status: {
      label: "Cambiar estado",
      Icon: CirclePower,
      disabledReason: inMaintenance
        ? "Hay un mantenimiento abierto. Ciérralo para cambiar el estado."
        : undefined,
    },
    "open-maintenance": {
      label: "Abrir mantenimiento",
      Icon: Wrench,
    },
    "close-maintenance": {
      label: "Cerrar mantenimiento",
      Icon: Wrench,
    },
    edit: {
      label: "Editar datos",
      Icon: ClipboardEdit,
    },
  };

  const primaryId: ActionId = assigned
    ? "return"
    : hasOpenMaintenance
      ? "close-maintenance"
      : canAssign
        ? "assign"
        : "status";

  const available: ActionId[] = [
    assigned ? "return" : "assign",
    "move",
    hasOpenMaintenance ? "close-maintenance" : "open-maintenance",
    "status",
    "edit",
  ];

  const moreIds = available.filter((id) => id !== primaryId && id !== "move");

  const toItem = (id: ActionId, tone: ActionTone = "neutral"): ActionItem => ({
    id,
    label: defs[id].label,
    icon: defs[id].Icon,
    tone,
    disabledReason: defs[id].disabledReason,
    onClick: () => setModal(id),
  });

  const sheetItem: ActionItem = {
    id: "sheet",
    label: "Hoja de vida",
    icon: FileDown,
    loading: sheet.isPending,
    onClick: () => sheet.mutate(),
  };

  // Restricciones para dar de baja
  const decommissionBlock = hasOpenMaintenance
    ? "Para dar de baja, primero cierra el mantenimiento."
    : assigned
      ? "Para dar de baja, primero registra la devolución."
      : undefined;

  return (
    <section
      aria-labelledby="asset-actions-title"
      className="w-full min-w-0 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-gray-700 dark:bg-gray-800/40"
    >
      <h2
        id="asset-actions-title"
        className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100"
      >
        ¿Qué quieres hacer con este activo?
      </h2>

      <ExpandableActionGrid
        main={[toItem(primaryId, "primary"), toItem("move"), sheetItem]}
        more={moreIds.map((id) => toItem(id))}
      />

      {/* DANGER ZONE */}
      <div className="mt-5 rounded-xl border border-red-200 bg-red-50/50 p-4 dark:border-red-900/50 dark:bg-red-950/10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-red-800 dark:text-red-300">
              Zona de peligro
            </h3>

            <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-400">
              Dar de baja este activo lo excluirá de las listas y búsquedas. Su
              historial se conservará.
            </p>

            {decommissionBlock && (
              <p
                role="status"
                className="mt-2 text-xs font-medium text-red-700 dark:text-red-400"
              >
                {decommissionBlock}
              </p>
            )}
          </div>

          <div className="w-full shrink-0 sm:w-40">
            <ActionTile
              icon={Trash2}
              label="Dar de baja"
              tone="danger"
              disabledReason={decommissionBlock}
              onClick={() => setModal("decommission")}
              className="min-h-20"
            />
          </div>
        </div>
      </div>

      {/* MODALS */}
      <ChangeStatusModal
        asset={asset}
        open={modal === "status"}
        onClose={close}
      />

      <OpenMaintenanceModal
        asset={asset}
        open={modal === "open-maintenance"}
        onClose={close}
      />

      <CloseMaintenanceModal
        asset={asset}
        open={modal === "close-maintenance"}
        onClose={close}
      />

      <MoveModal asset={asset} open={modal === "move"} onClose={close} />

      <AssignModal asset={asset} open={modal === "assign"} onClose={close} />

      <ReturnAssignmentModal
        asset={asset}
        open={modal === "return"}
        onClose={close}
      />

      <EditAssetModal asset={asset} open={modal === "edit"} onClose={close} />

      <DecommissionModal
        asset={asset}
        open={modal === "decommission"}
        onClose={close}
        onDone={() => navigate("/admin/activos", { replace: true })}
      />
    </section>
  );
}

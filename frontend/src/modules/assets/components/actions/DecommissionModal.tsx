import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AlertTriangle, ShieldAlert } from "lucide-react";

// COMPONENTES ATOMICOS
import Alert from "@/shared/components/ui/Alert";
import Button from "@/shared/components/ui/Buttons/button";
import FormField from "@/shared/components/ui/form/FormField";
import Modal from "@/shared/components/ui/dialog/Modal";
import { controlClass } from "@/shared/components/ui/Buttons/style.button";

// HOOKS
import { useDecommission } from "../../hooks/use-asset-mutation";

// SCHEMA - INPUTS ASSETS
import {
  decommissionSchema,
  type DecommissionInput,
  type DecommissionValues,
} from "../../schema/asset.schema";

// TYPES
import type { AssetCard } from "../../types";

interface Props {
  asset: AssetCard;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}

interface FormProps {
  asset: AssetCard;
  onClose: () => void;
  onDone: () => void;
}

function DecommissionForm({ asset, onClose, onDone }: FormProps) {
  const mutation = useDecommission(asset.id);
  const [confirmation, setConfirmation] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<DecommissionInput, unknown, DecommissionValues>({
    resolver: zodResolver(decommissionSchema),
    defaultValues: { motivo: "" },
    mode: "onChange",
  });

  const isConfirmationValid = confirmation === asset.codigoInventario;

  const canSubmit = isValid && isConfirmationValid && !mutation.isPending;

  const onSubmit = handleSubmit((values) => {
    if (!isConfirmationValid || mutation.isPending) return;

    mutation.mutate(values, {
      onSuccess: () => {
        toast.success(`${asset.codigoInventario} dado de baja`);
        onDone();
      },
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {/* ADVERTENCIA */}
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/20">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400">
            <ShieldAlert size={21} aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-red-800 dark:text-red-300">
              Esta acción es irreversible
            </h3>

            <p className="mt-1 text-sm leading-5 text-red-700 dark:text-red-400">
              El activo dejará de aparecer en las listas y búsquedas. Su
              historial se conservará y no podrá restaurarse desde la
              aplicación.
            </p>
          </div>
        </div>
      </div>

      {/* MOTIVO */}
      <FormField label="Motivo de la baja" error={errors.motivo?.message}>
        <textarea
          rows={3}
          maxLength={250}
          placeholder="Describe el motivo de la baja..."
          className={controlClass}
          disabled={mutation.isPending}
          {...register("motivo")}
        />
      </FormField>

      {/* TYPE TO CONFIRM */}
      <div className="space-y-3">
        <div>
          <label
            htmlFor="decommission-confirmation"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Confirmación de seguridad
          </label>

          <p className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
            Para confirmar esta operación, escribe exactamente el código del
            activo:
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-gray-700 dark:bg-gray-800">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Código del activo
          </p>

          <p className="break-all font-mono text-base font-bold tracking-wide text-slate-900 dark:text-slate-100">
            {asset.codigoInventario}
          </p>
        </div>

        <input
          id="decommission-confirmation"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Escribe el código del activo"
          className={controlClass}
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          disabled={mutation.isPending}
          aria-describedby="confirmation-feedback"
          aria-invalid={confirmation.length > 0 && !isConfirmationValid}
        />

        <div
          id="confirmation-feedback"
          aria-live="polite"
          className="flex items-center gap-2 text-xs"
        >
          {isConfirmationValid ? (
            <>
              <span className="size-2 rounded-full bg-emerald-500" />
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                Código confirmado correctamente.
              </span>
            </>
          ) : confirmation.length > 0 ? (
            <>
              <span className="size-2 rounded-full bg-red-500" />
              <span className="text-red-700 dark:text-red-400">
                El código no coincide.
              </span>
            </>
          ) : (
            <>
              <span className="size-2 rounded-full bg-slate-400" />
              <span className="text-slate-500 dark:text-slate-400">
                Escribe el código para habilitar la confirmación.
              </span>
            </>
          )}
        </div>
      </div>

      {/* ERROR DE API */}
      {mutation.error && <Alert>{mutation.error.message}</Alert>}

      {/* FOOTER */}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Cancelar
        </Button>

        <Button
          type="submit"
          variant="danger"
          loading={mutation.isPending}
          disabled={!canSubmit}
        >
          <AlertTriangle size={16} aria-hidden="true" />
          Dar de baja
        </Button>
      </div>
    </form>
  );
}

export default function DecommissionModal({
  asset,
  open,
  onClose,
  onDone,
}: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Dar de baja ${asset.codigoInventario}`}
    >
      {open && (
        <DecommissionForm asset={asset} onClose={onClose} onDone={onDone} />
      )}
    </Modal>
  );
}

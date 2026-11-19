import { ImageOff, Package } from "lucide-react";

import { useInView } from "@/shared/hooks/use-in-view";
import { cn } from "@/shared/lib/utils";

import { useAssetImage } from "../hooks/useAssetImage";
import type { Asset } from "../types";

const SIZES = {
  md: "w-20 sm:w-28",
  sm: "w-14 sm:w-20",
} as const;

interface Props {
  asset: Pick<Asset, "id" | "imagenArchivo">;
  size?: keyof typeof SIZES;
  className?: string;
}

/** 4:3 thumbnail for lists. Decorative: the link that contains it already describes the asset. */
export default function AssetThumb({ asset, size = "md", className }: Props) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const { url, isError } = useAssetImage(asset.id, asset.imagenArchivo, seen);

  const loading = asset.imagenArchivo !== null && !url && !isError;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "flex aspect-4/3 shrink-0 items-center justify-center overflow-hidden rounded-xl border",
        SIZES[size],
        "border-slate-200 bg-slate-50 text-slate-300",
        "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-600",
        loading && "animate-pulse",
        className,
      )}
    >
      {url ? (
        <img
          src={url}
          alt=""
          decoding="async"
          className="size-full object-cover"
        />
      ) : isError ? (
        <ImageOff size={20} />
      ) : loading ? null : (
        <Package size={22} />
      )}
    </div>
  );
}

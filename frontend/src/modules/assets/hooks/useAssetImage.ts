import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAssetImage } from "../api/assets.api";
import { assetKeys } from "../utils/asset-query-keys";

/** Descarga la imagen con el token y la expone como URL temporal para <img>. */
export function useAssetImage(
  id: number,
  archivo: string | null,
  enabled = true,
) {
  const query = useQuery({
    queryKey: assetKeys.image(id, archivo ?? ""),
    queryFn: () => getAssetImage(id),
    enabled: archivo !== null && enabled,
    staleTime: Infinity,
  });

  const url = useMemo(() => {
    if (!query.data) return null;
    return URL.createObjectURL(query.data);
  }, [query.data]);

  // Solo se encarga de liberar la URL anterior / al desmontar.
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  return { url, isLoading: query.isLoading, isError: query.isError };
}
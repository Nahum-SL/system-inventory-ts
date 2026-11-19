import { api } from "@/shared/lib/api-client";
import type { ApiResponse } from "@/shared/types/api.types";
import type {
  AreaOverviewFilters,
  AreasOverview,
  DashboardSummary,
} from "../types";

export const getDashboardSummary = async (): Promise<DashboardSummary> =>
  (await api.get<ApiResponse<DashboardSummary>>("/reports/summary")).data;

export const getAreasOverview = async (
  filters: AreaOverviewFilters = {},
): Promise<AreasOverview> => {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }

  const qs = params.toString();

  return (
    await api.get<ApiResponse<AreasOverview>>(
      `/reports/areas-overview${qs ? `?${qs}` : ""}`,
    )
  ).data;
};
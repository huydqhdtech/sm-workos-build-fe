import { ApiAuto } from "@/auto";
import {
  UpsertProductionDepartmentDto,
  UpsertProductionRoleDto,
} from "@/auto/iam-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getDepartmentProductions } from "./useGetDepartmentProductions";

const upsertProductionDepartment = async (
  productionDepartmentRequest: UpsertProductionDepartmentDto
) => {
  const currentDepartment = await getDepartmentProductions(
    productionDepartmentRequest.departmentId
  );
  const ids = currentDepartment.map((dept) => dept.id);
  const combinedIds = new Set([
    ...ids,
    ...productionDepartmentRequest.productionIds,
  ]);
  const response =
    await ApiAuto.iam.department.departmentControllerUpsertProduction({
      departmentId: productionDepartmentRequest.departmentId,
      productionIds: Array.from(combinedIds),
    });
  return response.data;
};

const upsertProductionRole = async (
  productionRoleRequest: UpsertProductionRoleDto
) => {
  
  const response = await ApiAuto.iam.role.roleControllerUpsertProduction(
    productionRoleRequest
  );
  return response.data;
};

const useUpsertProductionDepartment = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: upsertProductionDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Departments] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Productions] });
    },
    onError: (error) => {
      console.error("Error upserting production department:", error);
    },
  });
  return { mutate, isPending };
};

const useUpsertProductionRole = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: upsertProductionRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Roles] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Productions] });
    },
    onError: (error) => {
      console.error("Error upserting production role:", error);
    },
  });
  return { mutate, isPending };
};

export { useUpsertProductionDepartment, useUpsertProductionRole };

import { ApiAuto } from "@/auto";
import { UpsertProductionDto } from "@/auto/iam-service";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const createProduction = async (productionRequest: UpsertProductionDto) => {
  const response = await ApiAuto.iam.production.productionControllerUpsert(
    productionRequest
  );
  return response.data;
};

const updateProduction = async (productionRequest: UpsertProductionDto) => {
  const response = await ApiAuto.iam.production.productionControllerUpsert(
    productionRequest
  );
  return response.data;
};

const useCreateProduction = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: createProduction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Productions] });
    },
    onError: (error) => {
      console.error("Error creating production:", error);
    },
  });
  return { mutate, isPending };
};

const useUpdateProduction = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: updateProduction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Productions] });
    },
    onError: (error) => {
      console.error("Error updating production:", error);
    },
  });
  return { mutate, isPending };
};

export { useCreateProduction, useUpdateProduction };

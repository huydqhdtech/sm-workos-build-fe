import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const deleteProduction = async (productionId: number): Promise<void> => {
  await ApiAuto.iam.production.productionControllerRemove(productionId);
};

const useDeleteProduction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProduction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Productions] });
    },
  });
};

export default useDeleteProduction;

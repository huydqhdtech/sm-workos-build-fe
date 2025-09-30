import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getProductionDetail = async (productionId: number) => {
  const response = await ApiAuto.iam.production.productionControllerFindOne(
    productionId
  );
  return response.data;
};

const useGetProductionDetail = (productionId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY.ProductionDetail, productionId],
    queryFn: () => getProductionDetail(productionId),
    refetchOnWindowFocus: false,
    enabled: !!productionId,
  });
};

export { useGetProductionDetail };

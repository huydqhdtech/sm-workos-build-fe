import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const fetchDataTypes = async () => {
  const response =
    await ApiAuto.task.customField.dataTypeControllerFindAll();
  return response.data;
};
const useGetDataTypes = () => {
  return useQuery({
    queryKey: [QUERY_KEY.DataType],
    queryFn: fetchDataTypes,
    refetchOnWindowFocus: false,
    enabled: true,
  });
};
export default useGetDataTypes;

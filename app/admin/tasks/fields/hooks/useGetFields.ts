import { ApiAuto } from "@/auto";
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const fetchFields = async () => {
  const response =
    await ApiAuto.task.customField.customFieldControllerFindTemplateFields();
  return response.data;
};
const useGetFields = () => {
  return useQuery({
    queryKey: [QUERY_KEY.CustomField],
    queryFn: fetchFields,
    refetchOnWindowFocus: false,
    enabled: true,
  });
};
export default useGetFields;

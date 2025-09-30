import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useQuery } from "@tanstack/react-query";

const getDepartmentMembers = async (departmentId: number) => {
    const response = await ApiAuto.iam.department.departmentControllerFindOne(departmentId);
    return response.data;
}

const useGetDepartmentMembers = (departmentId: number) => {
    return useQuery({
        queryKey: [QUERY_KEY.DepartmentMembers, departmentId],
        queryFn: () => getDepartmentMembers(departmentId),
        enabled: !!departmentId,
    });
};

const getDepartmentMemberCount = async (departmentId: number): Promise<number> => {
  try {
    const response = await getDepartmentMembers(departmentId);
    return response.members.length;
  } catch (error) {
    console.error(`Failed to get member count for department ${departmentId}:`, error);
    return 0;
  }
};

const useDepartmentMemberCount = (departmentId: number) => {
    return useQuery({
        queryKey: [QUERY_KEY.DepartmentMemberCount, departmentId],
        queryFn: () => getDepartmentMemberCount(departmentId),
        staleTime: 1000 * 60 * 5, // 5 minutes
    })
}

export { useGetDepartmentMembers, useDepartmentMemberCount };
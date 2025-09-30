import { ApiAuto } from "@/auto";
import { ProductionDto, RoleDto } from "@/auto/iam-service";

const getDepartmentProductions = async (id: number) => {
  const response = await ApiAuto.iam.department.departmentControllerFindOne(id);
  return response.data.productions as ProductionDto[];
};

const getDepartmentRoles = async (id: number) => {
  const response = await ApiAuto.iam.role.roleControllerFindOne(id);
  return response.data ;
};

export { getDepartmentProductions, getDepartmentRoles };

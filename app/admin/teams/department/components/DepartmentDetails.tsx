"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Building2,
  Users,
  Plus,
  Edit,
  UserMinus,
  UserCog,
  UserPlus,
  Clapperboard,
} from "lucide-react";
import {
  DepartmentDto,
  MemberDepartmentDto,
  RoleDto,
} from "@/auto/iam-service/models";
import { NewUserFormValues } from "../page";
import AddMemberDialog from "./AddMemberDialog";
import DepartmentRoles from "./DepartmentDetailRoles";
import { useGetUsers } from "../../users/hooks/useGetUsers";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDeleteUser } from "../../users/hooks/useDeleteUser";
import { toast } from "sonner";
import { getDepartmentProductions } from "@/app/admin/apps/hooks/useGetDepartmentProductions";
import { ProductionDto } from "@/auto/iam-service";
import { useQuery } from "@tanstack/react-query";
import { ApiAuto } from "@/auto";
import { useState } from "react";

// Add this hook to get all productions
const useGetAllProductions = () => {
  return useQuery({
    queryKey: ["allProductions"],
    queryFn: async () => {
      const response =
        await ApiAuto.iam.production.productionControllerFindAll();
      return response.data;
    },
  });
};

interface DepartmentDetailsProps {
  selectedDepartment: DepartmentDto | null;
  departmentMembers?: MemberDepartmentDto[] | undefined;
  fetchedDepartmentMembers?: DepartmentDto;
  fetchedDepartments?: DepartmentDto[];
  isAddMemberOpen: boolean;
  onAddMemberOpenChange: (open: boolean) => void;
  onAddExistingMember: (userId: number, roleId: number) => void;
  onCreateUser: (values: NewUserFormValues) => void;
  onEditDepartment: (department: DepartmentDto) => void;
  onAddSubDepartment: (department: DepartmentDto) => void;
  isAddingMember: boolean;
  isCreatingUser: boolean;
  departmentRoles: RoleDto[];
}

export default function DepartmentDetails({
  selectedDepartment,
  departmentMembers,
  fetchedDepartmentMembers,
  fetchedDepartments,
  // allUsers,
  isAddMemberOpen,
  onAddMemberOpenChange,
  onAddExistingMember,
  onCreateUser,
  onEditDepartment,
  onAddSubDepartment,
  isAddingMember,
  isCreatingUser,
  departmentRoles,
}: DepartmentDetailsProps) {
  const [selectedProductionId, setSelectedProductionId] = useState<string>("");
  const [isAssigningProduction, setIsAssigningProduction] = useState(false);

  //hooks
  const { data: allUsers, isPending } = useGetUsers();
  const { mutate: deleteUser, isPending: isDeleting } = useDeleteUser();

  // Get department productions
  const {
    data: departmentProductions,
    isLoading: isLoadingProductions,
    refetch: refetchDepartmentProductions,
  } = useQuery({
    queryKey: ["departmentProductions", selectedDepartment?.id],
    queryFn: () =>
      selectedDepartment
        ? getDepartmentProductions(selectedDepartment.id)
        : Promise.resolve([]),
    enabled: !!selectedDepartment?.id,
  });

  // Get all productions for selection
  const { data: allProductions, isLoading: isLoadingAllProductions } =
    useGetAllProductions();

  // Get available productions (not assigned to current department)
  const availableProductions =
    allProductions?.filter(
      (production) =>
        !departmentProductions?.find(
          (assigned) => assigned.id === production.id
        )
    ) || [];

  // Get assigned production IDs for disabling
  const assignedProductionIds =
    departmentProductions?.map((prod) => prod.id) || [];

  // Handle assign production to department
  const handleAssignProduction = async () => {
    if (!selectedProductionId || !selectedDepartment) {
      toast.error("Please select a production to assign");
      return;
    }

    const productionId = parseInt(selectedProductionId);
    setIsAssigningProduction(true);

    try {
      // Get current production IDs from the department
      const currentProductionIds =
        departmentProductions?.map((prod) => prod.id) || [];

      // Combine current IDs with new production ID
      const updatedProductionIds = [...currentProductionIds, productionId];

      await ApiAuto.iam.department.departmentControllerUpsertProduction({
        departmentId: selectedDepartment.id,
        productionIds: updatedProductionIds, // Send all production IDs (existing + new)
      });

      toast.success("Production assigned successfully!");
      setSelectedProductionId("");
      refetchDepartmentProductions();
    } catch (error) {
      toast.error("Failed to assign production");
      console.error("Error assigning production:", error);
    } finally {
      setIsAssigningProduction(false);
    }
  };

  //temporary test function, need to change to memory removal in the Department
  const handleDeleteUser = (userId: number) => {
    deleteUser(userId, {
      onSuccess: () => {
        toast.success("User deleted successfully!");
      },
      onError: (error) => {
        toast.error("Failed to delete User");
        console.error("Error deleting User:", error);
      },
    });
  };

  if (!selectedDepartment) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Select Department
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-gray-500 py-8">
            <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Select a department to view details</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          {selectedDepartment.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="members" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="roles">Roles</TabsTrigger>
            <TabsTrigger value="info">Information</TabsTrigger>
            <TabsTrigger value="apps">Apps</TabsTrigger>
          </TabsList>

          {/* Members Tab */}
          <TabsContent value="members" className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCog className="h-5 w-5" />
                <h3 className="text-lg font-semibold">
                  Members in {selectedDepartment.name}
                  {departmentMembers && departmentMembers.length > 0
                    ? ` (${departmentMembers.length})`
                    : ""}
                </h3>
              </div>
              <AddMemberDialog
                selectedDepartment={selectedDepartment}
                allUsers={allUsers}
                isPending={isPending}
                isOpen={isAddMemberOpen}
                onOpenChange={onAddMemberOpenChange}
                onAddExistingMember={onAddExistingMember}
                onCreateUser={onCreateUser}
                isAddingMember={isAddingMember}
                isCreatingUser={isCreatingUser}
                departmentRoles={departmentRoles}
              />
            </div>

            {departmentMembers && departmentMembers.length > 0 ? (
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[250px]">Member</TableHead>
                      <TableHead>Main Role</TableHead>
                      <TableHead>Department Role</TableHead>
                      <TableHead>Company Join</TableHead>
                      <TableHead>Department Join</TableHead>
                      <TableHead>Added By</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {departmentMembers.map((member) => {
                      // Compute display values
                      const fullName =
                        `${member.user.firstName || ""} ${
                          member.user.lastName || ""
                        }`.trim() || member.user.userName;
                      const companyJoinDate =
                        member.user.joinDate || member.user.createdAt;
                      const departmentJoinDate = member.createdAt;
                      const assignerName =
                        `${member.assignByUser.firstName || ""} ${
                          member.assignByUser.lastName || ""
                        }`.trim() || member.assignByUser.userName;

                      return (
                        <TableRow key={member.user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage
                                  src={member.user.avatar || undefined}
                                />
                                <AvatarFallback>
                                  {member.user.firstName?.[0] ||
                                    member.user.userName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{fullName}</div>
                                <div className="text-sm text-gray-500 truncate">
                                  {member.user.email}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {member.user.role.name}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">
                                {member.role.name}
                              </Badge>
                              {/* Check if this member is a manager based on role or other criteria */}
                              {member.role.name
                                .toLowerCase()
                                .includes("trưởng") ||
                                member.role.name
                                  .toLowerCase()
                                  .includes("manager") ||
                                (member.role.name
                                  .toLowerCase()
                                  .includes("head") && (
                                  <Badge variant="default" className="text-xs">
                                    Manager
                                  </Badge>
                                ))}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {companyJoinDate
                              ? new Date(companyJoinDate).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  }
                                )
                              : "N/A"}
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(departmentJoinDate).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage
                                  src={member.assignByUser.avatar || undefined}
                                />
                                <AvatarFallback className="text-xs">
                                  {member.assignByUser.firstName?.[0] ||
                                    member.assignByUser.userName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm">{assignerName}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <UserMinus className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Remove Member
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to remove{" "}
                                    <strong>{fullName}</strong> from department{" "}
                                    <strong>{selectedDepartment.name}</strong>?
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleDeleteUser(member.user.id)
                                    }
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Remove Member
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">
                  No members in this department
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Add members to get started
                </p>
              </div>
            )}
          </TabsContent>

          {/* role Tab */}
          <TabsContent value="roles" className="space-y-4">
            <DepartmentRoles
              selectedDepartment={selectedDepartment}
              departmentRoles={departmentRoles}
              isLoading={false}
              hiddenSearchBox={true}
            />
          </TabsContent>

          {/* Information Tab */}
          <TabsContent value="info" className="space-y-4">
            {selectedDepartment && fetchedDepartmentMembers ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border-[1px] rounded-lg">
                    <div className="text-2xl font-bold">
                      {fetchedDepartmentMembers.members?.length || 0}
                    </div>
                    <div className="text-sm font-medium">Total Members</div>
                  </div>

                  <div className="text-center p-4 border-[1px] rounded-lg">
                    <div className="text-2xl font-bold">
                      {selectedDepartment.children?.length || 0}
                    </div>
                    <div className="text-sm font-medium">Sub-departments</div>
                  </div>

                  <div className="text-center p-4 border-[1px] rounded-lg">
                    <div className="text-2xl font-bold">
                      {fetchedDepartmentMembers.members?.filter(
                        (m) => m.assignByUser.role.id === m.user.id
                      ).length || 0}
                    </div>
                    <div className="text-sm">Managers</div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Department Name
                    </Label>
                    <div className="p-2 bg-gray-100 rounded-md">
                      <p className="text-sm font-medium">
                        {selectedDepartment.name}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Description
                  </Label>
                  <div className="p-2 bg-gray-100 rounded-md">
                    <p className="text-sm text-gray-600">
                      {selectedDepartment.description ||
                        "No description provided"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Parent Department
                    </Label>
                    <div className="p-2 bg-gray-100 rounded-md">
                      {selectedDepartment.parentId ? (
                        <p className="text-sm text-gray-600">
                          {fetchedDepartments?.find(
                            (d) => d.id === selectedDepartment.parentId
                          )?.name || "Unknown"}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-500 italic">
                          Root Department
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Sub-departments
                    </Label>
                    <div className="p-2 bg-gray-100 rounded-md">
                      <p className="text-sm text-gray-600">
                        {selectedDepartment.children?.length || 0}{" "}
                        sub-departments
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Department Manager
                  </Label>
                  <div className="p-3 bg-gray-50 rounded-md">
                    {fetchedDepartmentMembers.inCharge ? (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={fetchedDepartmentMembers.inCharge.avatar}
                          />
                          <AvatarFallback>
                            {fetchedDepartmentMembers.inCharge.userName?.charAt(
                              0
                            ) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">
                            {fetchedDepartmentMembers.inCharge.userName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {fetchedDepartmentMembers.inCharge.email}
                          </p>
                        </div>
                        <Badge variant="outline" className="ml-auto">
                          Manager
                        </Badge>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic">
                        No manager assigned
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => onEditDepartment(selectedDepartment)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Department
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => onAddSubDepartment(selectedDepartment)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Sub-department
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Loading department information...</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="apps" className="space-y-4">
            {selectedDepartment ? (
              <div className="space-y-4">
                {/* Header with Assign Section */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">
                      Department Applications
                    </h3>
                    <p className="text-sm text-gray-500">
                      Applications and productions assigned to{" "}
                      {selectedDepartment.name}
                    </p>
                  </div>
                </div>

                {/* Assign Production Section */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <UserPlus className="h-4 w-4" />
                    Assign Application to Department
                  </h4>
                  <div className="flex gap-3">
                    <Select
                      value={selectedProductionId}
                      onValueChange={setSelectedProductionId}
                      disabled={isLoadingAllProductions}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Select an application to assign" />
                      </SelectTrigger>
                      <SelectContent>
                        {allProductions?.length === 0 ||
                        isLoadingAllProductions ? (
                          <SelectItem value="no-apps" disabled>
                            {isLoadingAllProductions
                              ? "Loading..."
                              : "No applications available"}
                          </SelectItem>
                        ) : (
                          allProductions?.map((production) => {
                            const isAssigned = assignedProductionIds.includes(
                              production.id
                            );
                            return (
                              <SelectItem
                                key={production.id}
                                value={production.id.toString()}
                                disabled={isAssigned}
                              >
                                <div className="flex items-center gap-2 w-full">
                                  <Clapperboard
                                    className={`h-4 w-4 ${
                                      isAssigned ? "text-gray-400" : ""
                                    }`}
                                  />
                                  <span
                                    className={
                                      isAssigned ? "text-gray-400" : ""
                                    }
                                  >
                                    {production.name}
                                  </span>
                                  {isAssigned && (
                                    <Badge
                                      variant="secondary"
                                      className="ml-auto text-xs"
                                    >
                                      Assigned
                                    </Badge>
                                  )}
                                </div>
                              </SelectItem>
                            );
                          })
                        )}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={handleAssignProduction}
                      disabled={
                        !selectedProductionId ||
                        isAssigningProduction ||
                        availableProductions.length === 0
                      }
                    >
                      {isAssigningProduction ? "Assigning..." : "Assign"}
                    </Button>
                  </div>
                  {availableProductions.length === 0 &&
                    !isLoadingAllProductions && (
                      <p className="text-sm text-gray-500 mt-2">
                        All applications are already assigned to this
                        department.
                      </p>
                    )}
                </div>

                {/* Assigned Productions Display */}
                {isLoadingProductions ? (
                  <div className="text-center text-gray-500 py-8">
                    <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Loading applications...</p>
                  </div>
                ) : departmentProductions &&
                  departmentProductions.length > 0 ? (
                  <div className="space-y-4">
                    <div className="border rounded-lg">
                      <div className="p-4 border-b bg-gray-50">
                        <h4 className="font-medium text-gray-900">
                          Assigned Applications ({departmentProductions.length})
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                        {departmentProductions.map(
                          (production: ProductionDto) => (
                            <Card
                              key={production.id}
                              className="hover:shadow-md transition-shadow"
                            >
                              <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                  <Clapperboard className="h-4 w-4 text-blue-500" />
                                  {production.name}
                                </CardTitle>
                              </CardHeader>
                              <CardContent className="pt-0">
                                <p className="text-xs text-gray-600 mb-3">
                                  {production.description ||
                                    "No description available"}
                                </p>
                                <div className="flex items-center justify-between">
                                  <div className="flex gap-2">
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {production.departments?.length || 0}{" "}
                                      depts
                                    </Badge>
                                    <Badge
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      {production.roles?.length || 0} roles
                                    </Badge>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )
                        )}
                      </div>
                    </div>

                    {/* Summary Stats */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="text-blue-600 text-sm font-medium">
                          Assigned Apps
                        </div>
                        <div className="text-2xl font-bold text-blue-900">
                          {departmentProductions.length}
                        </div>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="text-green-600 text-sm font-medium">
                          Total Roles
                        </div>
                        <div className="text-2xl font-bold text-green-900">
                          {departmentProductions.reduce(
                            (sum, production) =>
                              sum + (production.roles?.length || 0),
                            0
                          )}
                        </div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-purple-600 text-sm font-medium">
                          Available to Assign
                        </div>
                        <div className="text-2xl font-bold text-purple-900">
                          {availableProductions.length}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-12">
                    <Clapperboard className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium">
                      No applications assigned
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      This department doesn't have any applications assigned yet
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Select a department to view applications</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

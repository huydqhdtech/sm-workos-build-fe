"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Building2,
  Plus,
  ChevronsDown,
  ChevronsUp,
} from "lucide-react";
import useGetDepartments from "./hooks/useGetDepartments";
import { DepartmentDto, UpsertDepartmentDto } from "@/auto/iam-service/models";
import { useGetDepartmentMembers } from "./hooks/useGetDepartmentMembers";
import useDeleteDepartment from "./hooks/useDeleteDepartment";
import { toast } from "sonner";
import { useEditDepartment } from "./hooks/useCreateDepartment";
import { useAddMemberDepartment } from "./hooks/useAddMemberDepartment";
import DepartmentTreeNode from "./components/DepartmentTreeNode";
import DepartmentDetails from "./components/DepartmentDetails";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AddNewDepartmentDialog from "./components/AddNewDepartmentDialog";

export interface DepartmentResponse {
  createdAt: string,
  updatedAt: string,
  id: number,
  name: string,
  description: string,
  inChargeId: number,
  parentId: number,
  parent: DepartmentDto,
  children: DepartmentResponse[],
}

export interface NewUserFormValues {
  assignRoleId: number;
  roleId: number;
  email: string;
  userName: string;
  password: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
}

export default function DepartmentPage() {
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentDto | null>(null);
  const [expandedDepartments, setExpandedDepartments] = useState<Set<number>>(new Set([1]));
  const [isAddDepartmentOpen, setIsAddDepartmentOpen] = useState(false);
  const [isEditDepartmentOpen, setIsEditDepartmentOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<DepartmentDto | null>(null);
  const [newDepartment, setNewDepartment] = useState({
    name: "",
    description: "",
    parentId: 0 as number | null
  });

  //hooks department
  const { mutate: editDepartment, isPending: isEditing } = useEditDepartment();
  const { data: fetchedDepartments, isPending: isFetching } = useGetDepartments();
  const { data: fetchedDepartmentMembers } = useGetDepartmentMembers(selectedDepartment?.id || 0);
  const { mutate: deleteDepartment } = useDeleteDepartment();
  const departmentMembers = fetchedDepartmentMembers?.members;
  const departmentRoles = fetchedDepartmentMembers?.roles || [];

  //hooks members
  const { mutate: addMemberToDepartment, isPending: isAddingMember } = useAddMemberDepartment();

  //function members
  const handleAddExistingMember = (userId: number, roleId: number) => {
    if (!selectedDepartment) {
      toast.error("No department selected");
      return;
    }
    addMemberToDepartment({
      departmentId: selectedDepartment.id,
      userId: userId,
      roleId: roleId
    }, {
      onSuccess: () => {
        toast.success("Member added successfully");
        setIsAddMemberOpen(false);
      },
      onError: (error) => {
        toast.error(`Failed to add member: ${error.message}`);
      }
    });
  };
  const handleCreateUser = (values: NewUserFormValues) => {
    addMemberToDepartment({
      departmentId: selectedDepartment?.id || 0,
      userId: 0, // Assuming userId is generated after creation
      roleId: values.assignRoleId,
      createUser: {
        roleId: values.roleId,
        email: values.email,
        userName: values.userName,
        password: values.password,
        avatar: values.avatarUrl || "",
        firstName: values.firstName || "",
        lastName: values.lastName || "",
      }
    }, {
      onSuccess: () => {
        toast.success("User created and added to department successfully");
        setIsAddMemberOpen(false);
      },
      onError: (error) => {
        toast.error(`Failed to create user: ${error.message}`);
      }
    })
  };
  //function helper
  const toggleExpanded = (id: number) => {
    const newExpanded = new Set(expandedDepartments);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedDepartments(newExpanded);
  };
  const expandAll = () => {
    const allIds = new Set<number>();
    const collectIds = (depts: DepartmentDto[]) => {
      depts.forEach(dept => {
        allIds.add(dept.id);
        collectIds(dept.children);
      });
    };
    collectIds(departmentTree);
    setExpandedDepartments(allIds);
  };
  const collapseAll = () => {
    setExpandedDepartments(new Set());
  };
  //function department
  const handleDeleteDepartment = (departmentId: number) => {
    deleteDepartment(departmentId, {
      onSuccess: () => {
        toast.success("Department deleted successfully");
        setSelectedDepartment(null);
        setExpandedDepartments(new Set([1])); // Reset to root
      },
      onError: (error) => {
        toast.error(`Failed to delete department: ${error.message}`);
      }
    });
  };
  const handleEditDepartment = () => {
    if (!editingDepartment) return;
    const updateData: UpsertDepartmentDto = {
      id: editingDepartment.id,
      name: editingDepartment.name,
      description: editingDepartment.description,
      parentId: editingDepartment.parentId,
      inChargeId: editingDepartment.inChargeId,
    };
    editDepartment(updateData, {
      onSuccess: () => {
        toast.success("Department updated successfully");
        setIsEditDepartmentOpen(false);
        setEditingDepartment(null);
      },
      onError: (error) => {
        toast.error(`Failed to update department: ${error.message}`);
      },
    });
  };
  const getAllDepartments = (depts: DepartmentDto[]): DepartmentDto[] => {
    const result: DepartmentDto[] = [];
    const traverse = (departments: DepartmentDto[]) => {
      for (const dept of departments) {
        result.push(dept);
        traverse(dept.children);
      }
    };
    traverse(depts);
    return result;
  };
  const handleSelectDepartment = (department: DepartmentDto) => {
    setSelectedDepartment(department);
  };
  const handleAddSubDepartment = (department: DepartmentDto) => {
    setNewDepartment({
      name: "",
      description: "",
      parentId: department.id
    });
    setIsAddDepartmentOpen(true);
  };
  const handleEditDepartmentFromTree = (department: DepartmentDto) => {
    setEditingDepartment(department);
    setIsEditDepartmentOpen(true);
  };
  const buildDepartmentTree = (departments: DepartmentDto[]): DepartmentDto[] => {
    if (!departments?.length) return [];
    const deptMap = new Map(
      departments.map(dept => [
        dept.id,
        { ...dept, children: [] as DepartmentDto[] }
      ])
    );
    const roots: DepartmentDto[] = [];
    for (const dept of deptMap.values()) {
      if (dept.parentId == null) {
        roots.push(dept);
      } else {
        const parent = deptMap.get(dept.parentId);
        if (parent) {
          parent.children.push(dept);
        }
      }
    }
    return roots;
  };
  const departmentTree = useMemo(() => {
    return buildDepartmentTree(fetchedDepartments || []);
  }, [fetchedDepartments]);
  // handle edit and add department clicks
  const handleEditDepartmentClick = (department: DepartmentDto) => {
    setEditingDepartment(department);
    setIsEditDepartmentOpen(true);
  };
  const handleAddSubDepartmentClick = (department: DepartmentDto) => {
    setNewDepartment({
      name: "",
      description: "",
      parentId: department.id
    });
    setIsAddDepartmentOpen(true);
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Department Management</h1>
          <p className="text-gray-600 mt-1">Manage organizational structure and members</p>
        </div>
        <Button variant="outline" onClick={() => {
          setNewDepartment({ name: "", description: "", parentId: null });
          setIsAddDepartmentOpen(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Department
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Tree */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Department Tree
              </CardTitle>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={expandAll}
                  className="h-8 w-8 p-0"
                  title="Expand All"
                >
                  <ChevronsDown className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={collapseAll}
                  className="h-8 w-8 p-0"
                  title="Collapse All"
                >
                  <ChevronsUp className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          {departmentTree && (
            <CardContent>
              <div className="space-y-1">
                {departmentTree.map((department) => (
                  <DepartmentTreeNode
                    key={department.id}
                    department={department}
                    isFetching={isFetching}
                    isExpanded={expandedDepartments.has(department.id)}
                    isSelected={selectedDepartment?.id === department.id}
                    expandedDepartments={expandedDepartments}
                    onToggleExpanded={toggleExpanded}
                    onSelectDepartment={handleSelectDepartment}
                    onAddSubDepartment={handleAddSubDepartment}
                    onEditDepartment={handleEditDepartmentFromTree}
                    onDeleteDepartment={handleDeleteDepartment}
                  />
                ))}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Department Details */}
        <DepartmentDetails
          selectedDepartment={selectedDepartment}
          departmentMembers={departmentMembers}
          fetchedDepartmentMembers={fetchedDepartmentMembers}
          fetchedDepartments={fetchedDepartments}
          // allUsers={allUsers}
          isAddMemberOpen={isAddMemberOpen}
          onAddMemberOpenChange={setIsAddMemberOpen}
          onAddExistingMember={handleAddExistingMember}
          onCreateUser={handleCreateUser}
          onEditDepartment={handleEditDepartmentClick}
          onAddSubDepartment={handleAddSubDepartmentClick}
          isAddingMember={isAddingMember}
          // isCreatingUser={isCreatingUser}
          isCreatingUser={isAddingMember}
          departmentRoles={departmentRoles}
        />
      </div>

      {/* Add Department Dialog */}
      <AddNewDepartmentDialog
        isOpen={isAddDepartmentOpen}
        setIsOpen={setIsAddDepartmentOpen}
        getAllDepartments={getAllDepartments}
        departmentTree={departmentTree} />

      {/* Edit Department Dialog */}
      <Dialog open={isEditDepartmentOpen} onOpenChange={setIsEditDepartmentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Department</DialogTitle>
          </DialogHeader>
          {editingDepartment && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Department Name</Label>
                <Input
                  id="edit-name"
                  value={editingDepartment.name}
                  onChange={(e) => setEditingDepartment({
                    ...editingDepartment,
                    name: e.target.value
                  })}
                  placeholder="Enter department name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Input
                  id="edit-description"
                  value={editingDepartment.description || ""}
                  onChange={(e) => setEditingDepartment({
                    ...editingDepartment,
                    description: e.target.value
                  })}
                  placeholder="Enter description"
                />
              </div>

              {/* Add Parent Department Selection */}
              <div className="space-y-2">
                <Label htmlFor="edit-parent">Parent Department</Label>
                <Select
                  value={editingDepartment.parentId ? String(editingDepartment.parentId) : ""}
                  onValueChange={(value) =>
                    setEditingDepartment({
                      ...editingDepartment,
                      parentId: Number(value)
                    })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {getAllDepartments(departmentTree)
                      .filter((dept) => dept.id !== editingDepartment.id) // Prevent self-parent
                      .map((dept) => (
                        <SelectItem key={dept.id} value={String(dept.id)}>
                          {dept.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDepartmentOpen(false);
                setEditingDepartment(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditDepartment}
              disabled={isEditing || !editingDepartment?.name.trim()}
            >
              {isEditing ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

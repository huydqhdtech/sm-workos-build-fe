"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Building2, Search, UserPlus, Settings } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { DepartmentDto, ProductionDto } from "@/auto/iam-service/models";
import { useUpsertProductionDepartment } from "../hooks/useUpsertProductionContext";
import useGetDepartments from "../../teams/department/hooks/useGetDepartments";

interface ProductionDepartmentManagerProps {
  production: ProductionDto;
}

export default function ProductionDepartmentManager({
  production,
}: ProductionDepartmentManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>("");

  // Hooks
  const { data: allDepartments } = useGetDepartments();
  const { mutate: upsertProductionDepartment, isPending: isAssigning } =
    useUpsertProductionDepartment();
  // Filter departments
  const filteredDepartments =
    production.departments?.filter((dept: { name: string }) =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || ([] as DepartmentDto[]);

  const availableDepartments =
    allDepartments?.filter(
      (dept) =>
        !production.departments?.find(
          (prodDept: { id: number }) => prodDept.id === dept.id
        )
    ) || [];

  const handleAssignDepartment = () => {
    if (!selectedDepartmentId) {
      toast({
        title: "Please select a department",
        description:
          "You must select a department to assign to the production.",
        duration: 3000,
        variant: "destructive",
      });
      return;
    }

    const departmentId = parseInt(selectedDepartmentId);

    upsertProductionDepartment(
      {
        departmentId: departmentId,
        productionIds: [production.id],
      },
      {
        onSuccess: () => {
          toast({
            title: "Department assigned to production successfully!",
            description: `Department ID: ${departmentId}`,
            duration: 3000,
            variant: "default",
          });
          setSelectedDepartmentId("");
        },
        onError: (error) => {
          toast({
            title: "Error assigning department",
            description: error.message || "An unexpected error occurred",
            duration: 3000,
            variant: "destructive",
          });
          console.error("Error assigning department:", error);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Assign Department Section */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Assign Department to Production
        </h3>
        <div className="flex gap-3">
          <Select
            value={selectedDepartmentId}
            onValueChange={setSelectedDepartmentId}
          >
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select a department to assign" />
            </SelectTrigger>
            <SelectContent>
              {availableDepartments.map((department) => (
                <SelectItem
                  key={department.id}
                  value={department.id.toString()}
                >
                  {department.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={handleAssignDepartment}
            disabled={!selectedDepartmentId || isAssigning}
          >
            {isAssigning ? "Assigning..." : "Assign"}
          </Button>
        </div>
      </div>
    </div>
  );
}

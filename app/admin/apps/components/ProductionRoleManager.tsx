"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Crown, Search, UserPlus, Settings, Shield } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { ProductionDto } from "@/auto/iam-service/models";
import { useUpsertProductionRole } from "../hooks/useUpsertProductionContext";
import useGetPosition from "../../teams/position/hooks/useGetPosition";

interface ProductionRoleManagerProps {
  production: ProductionDto;
}

export default function ProductionRoleManager({
  production,
}: ProductionRoleManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");

  // Hooks
  const { data: allRoles } = useGetPosition();
  const { mutate: upsertProductionRole, isPending: isAssigning } =
    useUpsertProductionRole();

  // Get assigned roles for this production
  const assignedRoles = production.roles || [];

  // Filter assigned roles based on search term
  const filteredRoles = assignedRoles.filter((role) =>
    role.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get available roles (not yet assigned to this production)
  const availableRoles =
    allRoles?.filter(
      (role) =>
        !assignedRoles.find((assignedRole) => assignedRole.id === role.id)
    ) || [];

  const handleAssignRole = () => {
    if (!selectedRoleId) {
      toast({
        title: "Please select a role",
        description: "You must select a role to assign to the production.",
        duration: 3000,
        variant: "destructive",
      });
      return;
    }

    const roleId = parseInt(selectedRoleId);

    upsertProductionRole(
      {
        productionIds: [production.id],
        roleId: roleId,
      },
      {
        onSuccess: () => {
          toast({
            title: "Role assigned to production successfully!",
            description: `Role ID: ${roleId}`,
            duration: 3000,
            variant: "default",
          });
          setSelectedRoleId("");
        },
        onError: (error) => {
          toast({
            title: "Error assigning role",
            description: error.message || "An unexpected error occurred",
            duration: 3000,
            variant: "destructive",
          });
          console.error("Error assigning role:", error);
        },
      }
    );
  };

  const handleRemoveRole = (roleId: number) => {
    // Implement remove logic if needed
    console.log("Remove role:", roleId);
  };

  return (
    <div className="space-y-6">
      {/* Assign Role Section */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Assign Role to Production
        </h3>
        <div className="flex gap-3">
          <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select a role to assign" />
            </SelectTrigger>
            <SelectContent>
              {availableRoles.length === 0 ? (
                <SelectItem value="no-roles" disabled>
                  No available roles
                </SelectItem>
              ) : (
                availableRoles.map((role) => (
                  <SelectItem key={role.id} value={role.id.toString()}>
                    <div className="flex items-center gap-2">
                      <Crown className="h-4 w-4" />
                      {role.name}
                      {role.department && (
                        <span className="text-xs text-gray-500">
                          ({role.department.name})
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          <Button
            onClick={handleAssignRole}
            disabled={
              !selectedRoleId || isAssigning || availableRoles.length === 0
            }
          >
            {isAssigning ? "Assigning..." : "Assign"}
          </Button>
        </div>
        {availableRoles.length === 0 && (
          <p className="text-sm text-gray-500 mt-2">
            All roles are already assigned to this production.
          </p>
        )}
      </div>
    </div>
  );
}

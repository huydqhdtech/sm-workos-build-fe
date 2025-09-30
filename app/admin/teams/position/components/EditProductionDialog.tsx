"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ProductionDto, UpsertRoleDto, DepartmentDto } from "@/auto/iam-service";
import useGetProductions from "@/app/admin/apps/hooks/useGetProductions";
import useEditProduction from "../hooks/apps/useEditProduction";

interface EditAppDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    position: (UpsertRoleDto & { department?: DepartmentDto } | null);
}

export default function EditAppDialog({
    isOpen,
    onOpenChange,
    position,
}: EditAppDialogProps) {
    const [selectedProductionIds, setSelectedProductionIds] = useState<number[]>([]);

    //hooks
    const { mutate: updateRoleProductions, isPending: isUpdating } = useEditProduction();
    const { data: allProductions } = useGetProductions();

    const handleProductionChange = (productionId: number, isChecked: boolean) => {
        setSelectedProductionIds(prev => {
            if (isChecked) {
                return [...prev, productionId];
            } else {
                return prev.filter(id => id !== productionId);
            }
        });
    };

    const handleSave = () => {
        if (!position) {
            toast.error("Please select a role to update app access.");
            return;
        }
        updateRoleProductions({
            roleId: position.id || 0,
            productionIds: selectedProductionIds
        }, {
            onSuccess: () => {
                toast.success(`App access for role "${position.name}" updated successfully!`);
                onOpenChange(false);
            },
            onError: (error) => {
                toast.error("Failed to update app access.");
                console.error("Error updating app access:", error);
            }
        });
    };

    // Group productions by category if available
    const groupedProductions = allProductions?.reduce((acc, production) => {
        const category = production.departments || 'General';
        if (!acc[category]) acc[category] = [];
        acc[category].push(production);
        return acc;
    }, {} as Record<string, ProductionDto[]>) || {};

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>
                        {position ? `Edit App Access: ${position.name}` : "Edit App Access"}
                    </DialogTitle>
                </DialogHeader>
                {position && (
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500">
                            Select the production apps you want to grant access to this role.
                        </p>
                        <div className="gap-4 max-h-96 overflow-y-auto pr-2">
                            {Object.entries(groupedProductions).map(([category, productions]) => (
                                <div key={category} className="w-full mb-6 border-b pb-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-base font-semibold text-gray-800">
                                            {category}
                                        </h4>
                                    </div>

                                    <div className="space-y-4 mt-2">
                                        <div className="pl-2 border-l border-gray-200">
                                            <div className="grid grid-cols-1 gap-3 pl-2">
                                                {productions.map((production) => (
                                                    <div key={production.id} className="flex items-start space-x-3 p-2 rounded hover:bg-gray-50">
                                                        <Checkbox
                                                            id={`production-${production.id}`}
                                                            checked={selectedProductionIds.includes(production.id)}
                                                            onCheckedChange={(checked) =>
                                                                handleProductionChange(production.id, checked as boolean)
                                                            }
                                                            className="mt-1"
                                                        />
                                                        <div className="flex-1">
                                                            <Label
                                                                htmlFor={`production-${production.id}`}
                                                                className="text-sm font-medium cursor-pointer text-gray-700"
                                                            >
                                                                {production.name}
                                                            </Label>
                                                            {production.description && (
                                                                <p className="text-xs text-gray-500 mt-1">
                                                                    {production.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                        {/* {production.status && (
                                                            <span className={`text-xs px-2 py-1 rounded-full ${production.status === 'active'
                                                                    ? 'bg-green-100 text-green-700'
                                                                    : 'bg-red-100 text-red-700'
                                                                }`}>
                                                                {production.status}
                                                            </span>
                                                        )} */}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {Object.keys(groupedProductions).length === 0 && (
                                <div className="text-center py-8">
                                    <p className="text-gray-500">No production apps available</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                <div className="flex justify-end gap-2 mt-6">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isUpdating}>
                        {isUpdating ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
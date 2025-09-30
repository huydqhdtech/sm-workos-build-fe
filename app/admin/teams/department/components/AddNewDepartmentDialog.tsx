import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { DepartmentDto } from "@/auto/iam-service";
import { useCreateDepartment } from "../hooks/useCreateDepartment";
import { toast } from "sonner";

export default function AddNewDepartmentDialog({
    isOpen,
    setIsOpen,
    getAllDepartments,
    departmentTree
}: {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    getAllDepartments: (depts: DepartmentDto[]) => DepartmentDto[];
    departmentTree: DepartmentDto[];
}) {
    const [newDepartment, setNewDepartment] = useState({
        name: "",
        description: "",
        parentId: 0 as number | null
    });
    //hooks
    const { mutate: createDepartment, isPending: isCreating } = useCreateDepartment();

    const handleCreateDepartment = async (department: { name: string; description: string; parentId: number | null }) => {
        const newDept = {
            name: department.name,
            description: department.description,
            parentId: department.parentId || undefined,
        };
        await createDepartment(newDept, {
            onSuccess: () => {
                toast.success("Department created successfully");
            },
            onError: (error) => {
                toast.error(`Failed to create department: ${error.message}`);
            },
        });
        setIsOpen(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Department</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                    <div className="space-y-2">
                        <Label htmlFor="name">Department Name *</Label>
                        <Input
                            id="name"
                            value={newDepartment.name}
                            onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
                            placeholder="Enter department name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={newDepartment.description}
                            onChange={(e) => setNewDepartment({ ...newDepartment, description: e.target.value })}
                            placeholder="Enter description"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="parent">Parent Department</Label>
                        <Select
                            value={newDepartment.parentId ? String(newDepartment.parentId) : ""}
                            onValueChange={(value) =>
                                setNewDepartment({
                                    ...newDepartment,
                                    parentId: value ? Number(value) : null,
                                })
                            }
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="root" />
                            </SelectTrigger>
                            <SelectContent>
                                {getAllDepartments(departmentTree).map((dept) => (
                                    <SelectItem key={dept.id} value={String(dept.id)}>
                                        {dept.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="flex justify-end gap-2 mt-6">
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={() => handleCreateDepartment(newDepartment)} disabled={isCreating}>
                        Add
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
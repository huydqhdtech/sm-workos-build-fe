import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo } from "react";
import { DepartmentDto } from "@/auto/iam-service";
import { useCreateDepartment } from "../hooks/useCreateDepartment";
import { toast } from "sonner";
import useGetDepartments from "../hooks/useGetDepartments";

export default function AddnewSubDepartmentDialog({
    isOpen,
    setIsOpen,
    newSubDepartment,
    setNewSubDepartment
}: {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    newSubDepartment: { name: string; description: string; parentId: number | null };
    setNewSubDepartment: (department: { name: string; description: string; parentId: number | null }) => void;
}) {
    //hooks
    const { mutate: createDepartment, isPending: isCreating } = useCreateDepartment();
    const { data: fetchedDepartments, isPending: isFetching } = useGetDepartments();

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

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Sub Department</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                    <div className="space-y-2">
                        <Label htmlFor="name">Department Name *</Label>
                        <Input
                            id="name"
                            value={newSubDepartment.name}
                            onChange={(e) => setNewSubDepartment({ ...newSubDepartment, name: e.target.value })}
                            placeholder="Enter department name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={newSubDepartment.description}
                            onChange={(e) => setNewSubDepartment({ ...newSubDepartment, description: e.target.value })}
                            placeholder="Enter description"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="parent">Parent Department</Label>
                        <Select
                            value={newSubDepartment.parentId ? String(newSubDepartment.parentId) : ""}
                            onValueChange={(value) =>
                                setNewSubDepartment({
                                    ...newSubDepartment,
                                    parentId: value ? Number(value) : null,
                                })
                            }
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select role" />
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
                    <Button onClick={() => handleCreateDepartment(newSubDepartment)} disabled={isCreating}>
                        Add
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
"use client";

import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import {
    Building2,
    Plus,
    Edit,
    Trash2,
    ChevronRight,
    ChevronDown,
    Loader2,
} from "lucide-react";
import { DepartmentDto } from "@/auto/iam-service/models";
import AddSubDepartmentDialog from "./AddSubDepartmentDialog";
import { useEffect, useState } from "react";

interface DepartmentTreeNodeProps {
    department: DepartmentDto;
    isFetching?: boolean;
    level?: number;
    isExpanded: boolean;
    isSelected: boolean;
    expandedDepartments: Set<number>;
    onToggleExpanded: (id: number) => void;
    onSelectDepartment: (department: DepartmentDto) => void;
    onAddSubDepartment: (department: DepartmentDto) => void;
    onEditDepartment: (department: DepartmentDto) => void;
    onDeleteDepartment: (departmentId: number) => void;
}

export default function DepartmentTreeNode({
    department,
    isFetching,
    level = 0,
    isExpanded,
    isSelected,
    expandedDepartments,
    onToggleExpanded,
    onSelectDepartment,
    onAddSubDepartment,
    onEditDepartment,
    onDeleteDepartment,
}: DepartmentTreeNodeProps) {
    const hasChildren = (department.children?.length ?? 0) > 0;
    const [isOpenAddSubDepartment, setIsOpenAddSubDepartment] = useState(false);
    const [newSubDepartment, setNewSubDepartment] = useState({
        name: "",
        description: "",
        parentId: 0 as number | null
    });
    useEffect(() => {
        if (isOpenAddSubDepartment && department) {
            setNewSubDepartment({
                name: "",
                description: "",
                parentId: department.id,
            });
        }
    }, [isOpenAddSubDepartment, department]);
    return (
        <div>
            <ContextMenu>
                <ContextMenuTrigger>
                    <div
                        className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer hover:bg-gray-50 ${isSelected ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                            }`}
                        style={{ paddingLeft: `${level * 20 + 8}px` }}
                        onClick={() => onSelectDepartment(department)}
                    >
                        {hasChildren && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-4 w-4 p-0"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleExpanded(department.id);
                                }}
                            >
                                {isFetching ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                ) : isExpanded ? (
                                    <ChevronDown className="h-3 w-3" />
                                ) : (
                                    <ChevronRight className="h-3 w-3" />
                                )}
                            </Button>
                        )}
                        {!hasChildren && <div className="w-4" />}
                        <Building2 className="h-4 w-4 text-blue-500" />
                        <span className="font-medium">{department.name}</span>
                    </div>
                </ContextMenuTrigger>
                <ContextMenuContent>
                    <ContextMenuItem onClick={() => {
                        setNewSubDepartment({ name: "", description: "", parentId: department.id });
                        setIsOpenAddSubDepartment(true);
                    }}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Sub-Department
                    </ContextMenuItem>
                    <ContextMenuItem onClick={() => onEditDepartment(department)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                    </ContextMenuItem>
                    <ContextMenuItem
                        className="text-red-600"
                        onClick={() => onDeleteDepartment(department.id)}
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                    </ContextMenuItem>
                </ContextMenuContent>
            </ContextMenu>

            {hasChildren && isExpanded && (
                <div>
                    {department.children.map((child) => (
                        <DepartmentTreeNode
                            key={child.id}
                            department={child}
                            level={level + 1}
                            isExpanded={expandedDepartments.has(child.id)}
                            isSelected={child.id === department.id}
                            expandedDepartments={expandedDepartments}
                            onToggleExpanded={onToggleExpanded}
                            onSelectDepartment={onSelectDepartment}
                            onAddSubDepartment={onAddSubDepartment}
                            onEditDepartment={onEditDepartment}
                            onDeleteDepartment={onDeleteDepartment}
                        />
                    ))}
                </div>
            )}
            <AddSubDepartmentDialog
                isOpen={isOpenAddSubDepartment}
                setIsOpen={setIsOpenAddSubDepartment}
                newSubDepartment={newSubDepartment}
                setNewSubDepartment={setNewSubDepartment}
            />

        </div>
    );
}
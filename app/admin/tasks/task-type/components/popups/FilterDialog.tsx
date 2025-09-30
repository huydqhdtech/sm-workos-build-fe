"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Department {
  id: number;
  name: string;
}

interface FilterDialogProps {
  departments: Department[];
  selectedDepartment: number | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (filters: { departmentId: number | null }) => void;
  trigger: React.ReactNode;
}

export function FilterDialog({
  departments,
  selectedDepartment,
  isOpen,
  onOpenChange,
  onApply,
  trigger,
}: FilterDialogProps) {
  const [tempDepartment, setTempDepartment] = useState<number | null>(
    selectedDepartment,
  );

  useEffect(() => {
    setTempDepartment(selectedDepartment);
  }, [selectedDepartment]);

  const handleApply = () => {
    onApply({
      departmentId: tempDepartment,
    });
  };

  const handleReset = () => {
    setTempDepartment(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Filter Task Types</DialogTitle>
          <DialogDescription>
            Apply filters to narrow down the task types list.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="department-filter">Department</Label>
            <Select
              value={tempDepartment?.toString() || ""}
              onValueChange={(value) =>
                setTempDepartment(value ? parseInt(value) : null)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All departments</SelectItem>
                {departments.map((department) => (
                  <SelectItem
                    key={department.id}
                    value={department.id.toString()}
                  >
                    {department.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button onClick={handleApply}>Apply Filters</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Edit, Trash2, Loader2, Plus, FolderOpen } from "lucide-react";
import useGetFields from "../hooks/useGetFields";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import UpdateFieldDialog from "./UpdateFieldDialog";
import CreateFieldDialog from "./CreateFieldDialog";
import { useState } from "react";
import { CustomFieldDto } from "@/auto/task-service";
import * as Icons from 'lucide-react';
import { formatDateTime } from "@/utils/formatDateTime";
import useDeleteCustomField from "../../task-type/[id]/hooks/useDeleteCustomField";

// Common table header component
const TableHeaderComponent = () => (
  <TableHeader>
    <TableRow className="border-b">
      <TableHead className="font-medium text-gray-700 py-4 px-6">
        <div className="space-y-1">
          <div>Name</div>
          <div className="text-xs font-normal text-gray-500">Field name displayed as label in tasks</div>
        </div>
      </TableHead>
      <TableHead className="font-medium text-gray-700 py-4 px-6">
        <div className="space-y-1">
          <div>Data type</div>
          <div className="text-xs font-normal text-gray-500">Data format for user input validation</div>
        </div>
      </TableHead>
      <TableHead className="font-medium text-gray-700 py-4 px-6">
        <div className="space-y-1">
          <div>Hide</div>
          <div className="text-xs font-normal text-gray-500">Hidden in task details if left empty</div>
        </div>
      </TableHead>
      <TableHead className="font-medium text-gray-700 py-4 px-6">
        <div className="space-y-1">
          <div>Created Time</div>
          <div className="text-xs font-normal text-gray-500">When this field was created</div>
        </div>
      </TableHead>
      <TableHead className="font-medium text-gray-700 py-4 px-6">
        <div className="space-y-1">
          <div>Updated Time</div>
          <div className="text-xs font-normal text-gray-500">Last modification time</div>
        </div>
      </TableHead>
      <TableHead className="font-medium text-gray-700 py-4 px-6 text-right">
        Actions
      </TableHead>
    </TableRow>
  </TableHeader>
);

export default function TableFields() {
  const [isOpenConfirmDialog, setIsOpenConfirmDialog] = useState(false);
  const [isOpenUpdateDialog, setIsOpenUpdateDialog] = useState(false);
  const [isCreateFieldOpen, setIsCreateFieldOpen] = useState(false);
  const [selectedField, setSelectedField] = useState<CustomFieldDto | null>(null);

  const { data: fields, isPending: isFetching, isError } = useGetFields();
  const { mutate: deleteField, isPending: isDeleting } = useDeleteCustomField();

  if (isError) {
    return <div>Error loading fields.</div>;
  }

  const handleDeleteField = async (isDeleteAll: boolean) => {
    if (!selectedField) return;
    deleteField({
      id: selectedField.id,
      delChild: isDeleteAll
    }, {
      onSuccess: () => {
        setIsOpenConfirmDialog(false);
        toast({
          title: "Field deleted",
          description: "The custom field has been successfully deleted.",
          variant: "default",
        });
      },
      onError: () => {
        toast({
          title: "Error deleting field",
          description:
            "There was an error deleting the custom field. Please try again.",
          variant: "destructive",
        });
      },
    });
  };

  // Common table wrapper component
  const TableWrapper = ({ children }: { children: React.ReactNode }) => (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeaderComponent />
          {children}
        </Table>
      </CardContent>
    </Card>
  );

  if (isFetching) {
    return (
      <TableWrapper>
        <TableBody>
          <TableRow>
            <TableCell colSpan={6} className="h-24 text-center">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <p className="text-muted-foreground">Loading fields...</p>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </TableWrapper>
    );
  }

  // Show empty state if no fields (only when not fetching)
  if (fields && fields.length === 0) {
    return (
      <>
        <Card>
          <CardContent className="p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
                <FolderOpen className="w-12 h-12 text-gray-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">No System Fields Found</h3>
                <p className="text-gray-600 max-w-sm">
                  You haven't created any system fields yet. Create your first system field to get started with consistent data structure across all work items.
                </p>
              </div>
              <Button 
                onClick={() => setIsCreateFieldOpen(true)}
                variant="outline"
                className="border-gray-300 text-gray-900 bg-white hover:bg-gray-50"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create your first field
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Create Field Dialog */}
        {isCreateFieldOpen && (
          <CreateFieldDialog onOpenChange={setIsCreateFieldOpen} />
        )}
      </>
    );
  }

  // If fields exist and have data, render the table
  if (!fields) {
    return <div>No data available.</div>;
  }

  return (
    <>
      <TableWrapper>
        <TableBody>
          {fields.map((field) => (
            <TableRow
              key={field.id}
              className="border-b hover:bg-gray-50"
            >
              <TableCell className="py-4 px-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{field.name}</span>
                  </div>
                  {field.defaultValue && (
                    <div className="text-xs text-gray-500">
                      Default: <span className="font-mono bg-gray-100 px-1 rounded">{field.defaultValue}</span>
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell className="py-4 px-6 text-gray-600 capitalize">
                <div className="flex items-center gap-2">
                  {field.dataType.icon && (() => {
                    const Icon = (Icons[field.dataType.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
                    return <Icon className="h-4 w-4" />;
                  })()}
                  {field.dataType.name}
                </div>
              </TableCell>
              <TableCell className="py-4 px-6">
                <div className="flex items-center">
                  {field.hideWhenEmpty ? (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Yes
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      No
                    </span>
                  )}
                </div>
              </TableCell>
              <TableCell className="py-4 px-6 text-gray-600">
                <div className="text-sm">
                  {formatDateTime(field.createdAt)}
                </div>
              </TableCell>
              <TableCell className="py-4 px-6 text-gray-600">
                <div className="text-sm">
                  {formatDateTime(field.updatedAt)}
                </div>
              </TableCell>
              <TableCell className="py-4 px-6 text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedField(field);
                      setIsOpenUpdateDialog(true);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsOpenConfirmDialog(true)
                      setSelectedField(field);
                    }}
                    disabled={isDeleting}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableWrapper>

      {/* Delete Confirmation Dialog */}
      {isOpenConfirmDialog && selectedField && (
        <DeleteConfirmDialog
          selectedField={selectedField}
          isDeleting={isDeleting}
          onClose={() => {
            setIsOpenConfirmDialog(false)
            setSelectedField(null)
          }}
          onConfirm={(isDeleteAll) => {
            handleDeleteField(isDeleteAll);
          }}
        />
      )}

      {/* Update Field Dialog */}
      {isOpenUpdateDialog && selectedField && (
        <UpdateFieldDialog
          isOpen={isOpenUpdateDialog}
          onOpenChange={(open) => {
            setIsOpenUpdateDialog(open);
            if (!open) {
              setSelectedField(null);
            }
          }}
          field={selectedField}
        />
      )}
    </>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Package,
  Building2,
  Crown,
  Users,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import { ProductionDto } from "@/auto/iam-service/models";
import useGetProductions from "./hooks/useGetProductions";
import useDeleteProduction from "./hooks/useDeleteProduction";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEY } from "@/constants/api";
import AddProductionDialog from "./components/AddProductionDialog";
import EditProductionDialog from "./components/EditProductionDialog";
import ProductionDepartmentManager from "./components/ProductionDepartmentManager";
import ProductionRoleManager from "./components/ProductionRoleManager";

export default function ProductionsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduction, setSelectedProduction] =
    useState<ProductionDto | null>(null);
  const [isAddProductionOpen, setIsAddProductionOpen] = useState(false);
  const [isEditProductionOpen, setIsEditProductionOpen] = useState(false);
  const [editingProduction, setEditingProduction] =
    useState<ProductionDto | null>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "departments" | "roles"
  >("overview");

  // Hooks
  const { data: productions, isLoading } = useGetProductions();
  const { mutate: deleteProduction, isPending: isDeleting } =
    useDeleteProduction();
  const queryClient = useQueryClient();

  // Filter productions based on search term
  const filteredProductions =
    productions?.filter(
      (production) =>
        production.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        production.description?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  const handleDeleteProduction = (productionId: number) => {
    deleteProduction(productionId, {
      onSuccess: () => {
        toast.success("Production deleted successfully!");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.Productions],
        });
        if (selectedProduction?.id === productionId) {
          setSelectedProduction(null);
        }
      },
      onError: (error) => {
        toast.error("Failed to delete production");
        console.error("Error deleting production:", error);
      },
    });
  };

  const openEditDialog = (production: ProductionDto) => {
    setEditingProduction(production);
    setIsEditProductionOpen(true);
  };

  const getColorClass = (color?: string) => {
    if (!color) return "bg-gray-100 text-gray-800";
    return `bg-${color}-100 text-${color}-800`;
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Apps Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your projects, apps, and production environments
          </p>
        </div>
        <Button
          onClick={() => setIsAddProductionOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add App
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Productions List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                All Apps
              </CardTitle>
              <CardDescription>
                Select a production to view details and manage settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search productions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Productions List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {isLoading ? (
                  <div className="text-center py-4 text-gray-500">
                    Loading...
                  </div>
                ) : filteredProductions.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">
                    {searchTerm
                      ? "No productions found"
                      : "No productions available"}
                  </div>
                ) : (
                  filteredProductions.map((production) => (
                    <div
                      key={production.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedProduction?.id === production.id
                        ? "bg-blue-50 border-blue-200"
                        : "hover:bg-gray-50"
                        }`}
                      onClick={() => setSelectedProduction(production)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold"
                            style={{
                              backgroundColor: production.color || "#gray",
                            }}
                          >
                            {production.icon ||
                              production.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-sm">
                              {production.name}
                            </div>
                            {production.description && (
                              <div className="text-xs text-gray-500 truncate max-w-32">
                                {production.description}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditDialog(production);
                            }}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Production
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "
                                  {production.name}"? This action cannot be
                                  undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() =>
                                    handleDeleteProduction(production.id)
                                  }
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Production Details */}
        <div className="lg:col-span-2">
          {selectedProduction ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                      style={{
                        backgroundColor: selectedProduction.color || "#gray",
                      }}
                    >
                      {selectedProduction.icon ||
                        selectedProduction.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <CardTitle>{selectedProduction.name}</CardTitle>
                      <CardDescription>
                        {selectedProduction.description}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge className={getColorClass(selectedProduction.color)}>
                    Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {/* Tabs */}
                <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setActiveTab("overview")}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === "overview"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                      }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab("departments")}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === "departments"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                      }`}
                  >
                    Departments
                  </button>
                  <button
                    onClick={() => setActiveTab("roles")}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === "roles"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                      }`}
                  >
                    Roles
                  </button>
                </div>

                {/* Tab Content */}
                {activeTab === "overview" && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                          <Building2 className="h-4 w-4" />
                          <span className="text-sm font-medium">
                            Departments
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {/* TODO: Fetch departments count from context */}0
                        </div>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                          <Crown className="h-4 w-4" />
                          <span className="text-sm font-medium">Roles</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {/* TODO: Fetch roles count from context */}0
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">
                        App Details
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <label className="text-sm font-medium text-gray-600">
                            Created At
                          </label>
                          <div className="text-gray-900">
                            {new Date(
                              selectedProduction.createdAt
                            ).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">
                            Last Updated
                          </label>
                          <div className="text-gray-900">
                            {new Date(
                              selectedProduction.updatedAt
                            ).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">
                            Color Theme
                          </label>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-4 h-4 rounded-full border"
                              style={{
                                backgroundColor:
                                  selectedProduction.color || "#gray",
                              }}
                            />
                            <span className="text-gray-900">
                              {selectedProduction.color || "Default"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "departments" && (
                  <ProductionDepartmentManager
                    production={selectedProduction}
                  />
                )}

                {activeTab === "roles" && (
                  <ProductionRoleManager production={selectedProduction} />
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-96">
                <div className="text-center">
                  <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Production Selected
                  </h3>
                  <p className="text-gray-500">
                    Select a production from the list to view details
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Add Production Dialog */}
      <AddProductionDialog
        isOpen={isAddProductionOpen}
        onOpenChange={setIsAddProductionOpen}
      />

      {/* Edit Production Dialog */}
      <EditProductionDialog
        isOpen={isEditProductionOpen}
        onOpenChange={setIsEditProductionOpen}
        production={editingProduction}
      />
    </div>
  );
}

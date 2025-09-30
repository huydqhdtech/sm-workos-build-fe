import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import * as Icons from 'lucide-react';
import { UseFormReturn } from "react-hook-form";
import { DataTypeDto, UpsertCustomFieldDtoGroupEnum } from "@/auto/task-service";
import useGetDataTypes from "../fields/hooks/useGetDataType";

interface FieldFormBaseProps {
  form: UseFormReturn<any>;
  isEdit?: boolean;
  taskTypeId?: number;
  isDefaultSystemField?: boolean;
  showGroup?: boolean;
}

const groupOptions = [
  { value: UpsertCustomFieldDtoGroupEnum.NUMBER_1, label: "System Field" },
  { value: UpsertCustomFieldDtoGroupEnum.NUMBER_2, label: "Description Field" },
  { value: UpsertCustomFieldDtoGroupEnum.NUMBER_3, label: "Context Field" },
  { value: UpsertCustomFieldDtoGroupEnum.NUMBER_4, label: "Custom Field" },
];

export default function FieldFormBase({ 
  form, 
  isEdit = false, 
  taskTypeId,
  isDefaultSystemField = false,
  showGroup = true,
}: FieldFormBaseProps) {
  // Fetch data types from API
  const { data: dataTypes, isLoading: isLoadingDataTypes } = useGetDataTypes();
  
  const isSystemField = taskTypeId === undefined;

  // Watch dataType to update icon automatically
  const watchedDataType = form.watch("dataTypeId");
  React.useEffect(() => {
    if (watchedDataType && dataTypes) {
      const selectedDataType = dataTypes.dataTypes.find((dt: DataTypeDto) => dt.id === watchedDataType);
      if (selectedDataType && selectedDataType.icon) {
        form.setValue("icon", selectedDataType.icon);
      }
    }
  }, [watchedDataType, form, dataTypes]);

  // Group data types by groupLabel for better organization
  const groupedDataTypes = React.useMemo(() => {
    if (!dataTypes) return {};
    
    const grouped: { [key: string]: DataTypeDto[] } = {};
    dataTypes.dataTypes.forEach((dataType: DataTypeDto) => {
      const groupLabel = dataType.groupLabel || 'Other';
      if (!grouped[groupLabel]) {
        grouped[groupLabel] = [];
      }
      grouped[groupLabel].push(dataType);
    });
    
    return grouped;
  }, [dataTypes]);

  // Get data type info by ID
  const getDataTypeById = (id: number) => {
    if (!dataTypes || !id) return null;
    return dataTypes.dataTypes.find((dt: DataTypeDto) => dt.id === id);
  };

  // Get available group options based on taskTypeId
  const availableGroupOptions = isSystemField 
    ? groupOptions.filter(option => option.value === UpsertCustomFieldDtoGroupEnum.NUMBER_1)
    : groupOptions.filter(option => option.value !== UpsertCustomFieldDtoGroupEnum.NUMBER_1);

  return (
    <div className="space-y-4">
      {showGroup ? (
        <div className="grid grid-cols-1 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Field Name *</FormLabel>
                <p className="text-xs text-gray-500 mb-2">
                    The name of this field that will be displayed as a label when users create or view task details.
                </p>
                <FormControl>
                  <Input 
                    placeholder="Enter field name" 
                    {...field} 
                    readOnly={isDefaultSystemField}
                    className={isDefaultSystemField ? "bg-gray-50 cursor-not-allowed" : ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="group"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Group</FormLabel>
                <p className="text-xs text-gray-500 mb-2">
                    The group that helps categorize fields in task details for better organization.
                </p>
                <FormControl>
                  <Select 
                    onValueChange={(value) => field.onChange(Number(value))} 
                    value={field.value?.toString()}
                    disabled={isDefaultSystemField}
                  >
                    <SelectTrigger className={isDefaultSystemField ? "bg-gray-50 cursor-not-allowed" : ""}>
                      <SelectValue placeholder="Select group" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableGroupOptions.map((group) => (
                        <SelectItem key={group.value} value={group.value.toString()}>
                          {group.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dataTypeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data Type *</FormLabel>
                <p className="text-xs text-gray-500 mb-2">
                    The data type of this field that helps users input data in the correct format as intended by the admin.
                </p>
                <FormControl>
                  <Select 
                    onValueChange={(value) => field.onChange(parseInt(value))} 
                    value={field.value?.toString()}
                    disabled={isDefaultSystemField || isLoadingDataTypes}
                  >
                    <SelectTrigger className={isDefaultSystemField ? "bg-gray-50 cursor-not-allowed" : ""}>
                      <SelectValue placeholder={isLoadingDataTypes ? "Loading data types..." : "Select data type"}>
                        {!isLoadingDataTypes && field.value && (() => {
                          const dataType = getDataTypeById(field.value);
                          if (dataType) {
                            const Icon = (Icons[dataType.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
                            return (
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                <span>{dataType.name}</span>
                              </div>
                            );
                          }
                          return null;
                        })()}
                        {isLoadingDataTypes && (
                          <div className="flex items-center gap-2">
                            <Icons.Loader2 className="h-4 w-4 animate-spin" />
                            <span>Loading...</span>
                          </div>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {isLoadingDataTypes ? (
                        <SelectItem value="loading" disabled>
                          <div className="flex items-center gap-2">
                            <Icons.Loader2 className="h-4 w-4 animate-spin" />
                            <span>Loading data types...</span>
                          </div>
                        </SelectItem>
                      ) : (
                        Object.entries(groupedDataTypes).map(([groupLabel, dataTypesInGroup]) => (
                          <div key={groupLabel}>
                            {Object.keys(groupedDataTypes).length > 1 && (
                              <div className="px-2 py-1.5 text-sm font-semibold text-gray-600 bg-gray-50">
                                {groupLabel}
                              </div>
                            )}
                            {dataTypesInGroup.map((dataType: DataTypeDto) => {
                              const Icon = (Icons[dataType.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
                              return (
                                <SelectItem key={dataType.id} value={dataType.id.toString()}>
                                  <div className="flex items-center gap-2">
                                    <Icon className="h-4 w-4" />
                                    <span>{dataType.name}</span>
                                  </div>
                                </SelectItem>
                              );
                            })}
                            {Object.keys(groupedDataTypes).length > 1 && 
                             groupLabel !== Object.keys(groupedDataTypes)[Object.keys(groupedDataTypes).length - 1] && (
                              <div className="my-1 border-t border-gray-200" />
                            )}
                          </div>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="hideWhenEmpty"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isDefaultSystemField}
                    className={isDefaultSystemField ? "cursor-not-allowed" : ""}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                    <FormLabel className={isDefaultSystemField ? "cursor-not-allowed text-gray-500" : ""}>
                    Hide when empty
                    </FormLabel>
                    <p className="text-xs text-gray-500">
                        If enabled, this field will not be displayed in task details when users leave it empty during task creation.
                    </p>
                </div>
              </FormItem>
            )}
          />
        </div>
      ) : (
        // Simple layout without group field
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Field Name *</FormLabel>
                    <p className="text-xs text-gray-500 mb-2">
                        The name of this field that will be displayed as a label when users create or view task details.
                    </p>
                <FormControl>
                  <Input placeholder="Enter field name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dataTypeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data Type *</FormLabel>
                    <p className="text-xs text-gray-500 mb-2">
                        The data type of this field that helps users input data in the correct format as intended by the admin.
                    </p>
                <FormControl>
                  <Select 
                    onValueChange={(value) => field.onChange(parseInt(value))} 
                    value={field.value?.toString()} 
                    disabled={isLoadingDataTypes}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={isLoadingDataTypes ? "Loading data types..." : "Select data type"}>
                        {!isLoadingDataTypes && field.value && (() => {
                          const dataType = getDataTypeById(field.value);
                          if (dataType) {
                            const Icon = (Icons[dataType.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
                            return (
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                <span>{dataType.name}</span>
                              </div>
                            );
                          }
                          return null;
                        })()}
                        {isLoadingDataTypes && (
                          <div className="flex items-center gap-2">
                            <Icons.Loader2 className="h-4 w-4 animate-spin" />
                            <span>Loading...</span>
                          </div>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {isLoadingDataTypes ? (
                        <SelectItem value="loading" disabled>
                          <div className="flex items-center gap-2">
                            <Icons.Loader2 className="h-4 w-4 animate-spin" />
                            <span>Loading data types...</span>
                          </div>
                        </SelectItem>
                      ) : (
                        Object.entries(groupedDataTypes).map(([groupLabel, dataTypesInGroup]) => (
                          <div key={groupLabel}>
                            {Object.keys(groupedDataTypes).length > 1 && (
                              <div className="px-2 py-1.5 text-sm font-semibold text-gray-600 bg-gray-50">
                                {groupLabel}
                              </div>
                            )}
                            {dataTypesInGroup.map((dataType: DataTypeDto) => {
                              const Icon = (Icons[dataType.icon as keyof typeof Icons] || Icons.Info) as React.ComponentType<any>;
                              return (
                                <SelectItem key={dataType.id} value={dataType.id.toString()}>
                                  <div className="flex items-center gap-2">
                                    <Icon className="h-4 w-4" />
                                    <span>{dataType.name}</span>
                                  </div>
                                </SelectItem>
                              );
                            })}
                            {Object.keys(groupedDataTypes).length > 1 && 
                             groupLabel !== Object.keys(groupedDataTypes)[Object.keys(groupedDataTypes).length - 1] && (
                              <div className="my-1 border-t border-gray-200" />
                            )}
                          </div>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="hideWhenEmpty"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                    <FormLabel>Hide when empty</FormLabel>
                    <p className="text-xs text-gray-500">
                        If enabled, this field will not be displayed in task details when users leave it empty during task creation.
                    </p>
                </div>
              </FormItem>
            )}
          />
        </div>
      )}

      <FormField
        control={form.control}
        name="defaultValue"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Default Value</FormLabel>
            <p className="text-xs text-gray-500 mb-2">
            The default value that will be pre-filled in this field when users create new tasks.
            </p>
            <FormControl>
              <Input
                placeholder="Enter default value (optional)"
                {...field}
                readOnly={isDefaultSystemField}
                className={isDefaultSystemField ? "bg-gray-50 cursor-not-allowed" : ""}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
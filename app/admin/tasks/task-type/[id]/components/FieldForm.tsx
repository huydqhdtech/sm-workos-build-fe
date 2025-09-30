import React from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/shared-ui/components/ui/tabs";
import { DataTypeDto } from "@/auto/task-service";
import * as Icons from 'lucide-react';
import { UseFormReturn } from "react-hook-form";
import useGetDataTypes from "@/app/admin/tasks/fields/hooks/useGetDataType";
import RulesConfiguration from "./RulesConfiguration";
import EventsConfiguration from "./EventsConfiguration";
import FieldFormBase from "@/app/admin/tasks/components/FieldFormBase";

interface FieldFormProps {
  form: UseFormReturn<any>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isPending: boolean;
  isEdit?: boolean;
  taskTypeId?: number;
  defaultTab?: 'information' | 'rules' | 'events';
  isDefaultSystemField?: boolean;
}

export default function FieldForm({ 
  form, 
  onSubmit, 
  onCancel, 
  isPending, 
  isEdit = false, 
  taskTypeId,
  defaultTab = 'information',
  isDefaultSystemField = false
}: FieldFormProps) {
  // Fetch data types from API
  const { data: dataTypes, isLoading: isLoadingDataTypes } = useGetDataTypes();
  
  // Map tab names để consistent với interface
  const tabMap = {
    'information': 'info',
    'rules': 'rules',
    'events': 'events'
  };
  
  const [activeTab, setActiveTab] = React.useState(tabMap[defaultTab] || "info");

  // Get data type info by ID
  const getDataTypeById = (id: number) => {
    if (!dataTypes || !id) return null;
    return dataTypes.dataTypes.find((dt: DataTypeDto) => dt.id === id);
  };
  
  const handleSubmit = (data: any) => {
    const selectedDataType = getDataTypeById(data.dataTypeId);
    const submitData = {
      ...data,
      icon: selectedDataType?.icon || "Info",
      rules: data.rules || [],
      events: data.events || []
    };
    onSubmit(submitData);
  };

  // Watch dataType for rules and events configuration
  const watchedDataType = form.watch("dataTypeId");

  // Watch for rules changes để update tab badge
  const watchedRules = form.watch("rules") || [];
  const watchedEvents = form.watch("events") || [];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="info">Information</TabsTrigger>
            <TabsTrigger value="rules" disabled={!watchedDataType}>
              Rules {watchedRules.length > 0 && <span className="ml-1 bg-blue-500 text-white text-xs rounded-full px-1">{watchedRules.length}</span>}
            </TabsTrigger>
            <TabsTrigger value="events" disabled={!watchedDataType}>
              Events {watchedEvents.length > 0 && <span className="ml-1 bg-green-500 text-white text-xs rounded-full px-1">{watchedEvents.length}</span>}
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Information */}
          <TabsContent value="info" className="mt-6">
            {isDefaultSystemField && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <div className="flex items-start gap-2">
                  <Icons.AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-yellow-800 font-medium">
                      This is a default system field and cannot be modified.
                    </p>
                    <p className="text-sm text-yellow-700 mt-1">
                      You can only configure rules and events for this field.
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <FieldFormBase 
              form={form}
              isEdit={isEdit}
              taskTypeId={taskTypeId}
              isDefaultSystemField={isDefaultSystemField}
              showGroup={true}
            />

            {!watchedDataType && (
              <div className="p-4 bg-muted/50 rounded-lg border-2 border-dashed mt-4">
                <p className="text-sm text-muted-foreground text-center">
                  Please select a data type to configure rules and events
                </p>
              </div>
            )}
          </TabsContent>

          {/* Tab 2: Rules */}
          <TabsContent value="rules" className="mt-6">
            {watchedDataType ? (
              <RulesConfiguration
                dataType={(() => {
                  return getDataTypeById(watchedDataType);
                })()}
                rules={watchedRules}
                onRulesChange={(newRules) => {
                  form.setValue("rules", newRules);
                }}
              />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>Please select a data type first</p>
              </div>
            )}
          </TabsContent>

          {/* Tab 3: Events */}
          <TabsContent value="events" className="mt-6">
            {watchedDataType ? (
              <EventsConfiguration
                taskTypeId={taskTypeId!}
                actions={dataTypes?.actions || []}
                dataType={(() => {
                  return getDataTypeById(watchedDataType);
                })()}
                events={watchedEvents}
                onEventsChange={(newEvents) => {
                  form.setValue("events", newEvents);
                }}
              />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>Please select a data type first</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Form Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (isEdit ? "Updating..." : "Creating...") : (isEdit ? "Update Field" : "Create Field")}
          </Button>
        </div>
      </form>
    </Form>
  );
}

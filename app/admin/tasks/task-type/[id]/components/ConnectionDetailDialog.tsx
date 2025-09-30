import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/app/shared-ui/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/shared-ui/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { WorkflowConnection, WorkflowRule, WorkflowEvent } from "../types/workflowTypes";
import WorkflowRulesConfiguration from "./WorkflowRulesConfiguration";
import WorkflowEventsConfiguration from "./WorkflowEventsConfiguration";

interface ConnectionDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connection: WorkflowConnection | null;
  onUpdateConnection: (connection: WorkflowConnection) => void;
  availableFields?: any[];
  availableStatuses?: any[];
  taskTypeId?: number;
}

const connectionFormSchema = z.object({
  name: z.string().min(1, "Connection name is required"),
  description: z.string().optional(),
});

type ConnectionFormValues = z.infer<typeof connectionFormSchema>;

export default function ConnectionDetailDialog({
  open,
  onOpenChange,
  connection,
  onUpdateConnection,
  availableFields = [],
  availableStatuses = [],
  taskTypeId
}: ConnectionDetailDialogProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'rules' | 'events'>('info');
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [events, setEvents] = useState<WorkflowEvent[]>([]);

  const form = useForm<ConnectionFormValues>({
    resolver: zodResolver(connectionFormSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  // Load connection data when dialog opens
  useEffect(() => {
    if (connection && open) {
      form.reset({
        name: connection.name || "",
        description: connection.description || "",
      });
      setRules(connection.rules || []);
      setEvents(connection.events || []);
      setActiveTab('info');
    }
  }, [connection, open, form]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setRules([]);
      setEvents([]);
      setActiveTab('info');
    }
  }, [open, form]);

  const handleSubmit = (data: ConnectionFormValues) => {
    if (!connection) return;

    const updatedConnection: WorkflowConnection = {
      ...connection,
      name: data.name,
      description: data.description,
      rules,
      events,
    };

    onUpdateConnection(updatedConnection);
    onOpenChange(false);
  };

  const getFromStatusName = () => {
    if (!connection) return "";
    if (connection.from === 'START') return 'START';
    const status = availableStatuses.find(s => s.id.toString() === connection.from);
    return status?.name || 'Unknown Status';
  };

  const getToStatusName = () => {
    if (!connection) return "";
    const status = availableStatuses.find(s => s.id.toString() === connection.to);
    return status?.name || 'Unknown Status';
  };

  if (!connection) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>
            Connection Details: {getFromStatusName()} → {getToStatusName()}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="info">Information</TabsTrigger>
                  <TabsTrigger value="rules">
                    Rules {rules.length > 0 && (
                      <span className="ml-1 bg-blue-500 text-white text-xs rounded-full px-1">
                        {rules.length}
                      </span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="events">
                    Events {events.length > 0 && (
                      <span className="ml-1 bg-green-500 text-white text-xs rounded-full px-1">
                        {events.length}
                      </span>
                    )}
                  </TabsTrigger>
                </TabsList>

                {/* Tab 1: Information */}
                <TabsContent value="info" className="mt-6">
                  <div className="space-y-4">
                    {/* Connection Flow Info */}
                    <div className="bg-muted/30 p-4 rounded-lg border">
                      <h4 className="font-medium mb-2">Transition Flow</h4>
                      <div className="flex items-center justify-center space-x-4">
                        <div className="bg-white px-3 py-2 rounded border">
                          <span className="font-medium">{getFromStatusName()}</span>
                        </div>
                        <div className="text-muted-foreground">→</div>
                        <div className="bg-white px-3 py-2 rounded border">
                          <span className="font-medium">{getToStatusName()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Connection Details */}
                    <div className="grid grid-cols-1 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Transition Name *</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter transition name (e.g., Approve, Reject, Complete)" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Describe what this transition does and when it should be used"
                                rows={3}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Connection Statistics */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-muted/30 p-3 rounded border text-center">
                        <div className="text-sm text-muted-foreground">Rules</div>
                        <div className="text-lg font-semibold">{rules.length}</div>
                      </div>
                      <div className="bg-muted/30 p-3 rounded border text-center">
                        <div className="text-sm text-muted-foreground">Events</div>
                        <div className="text-lg font-semibold">{events.length}</div>
                      </div>
                      <div className="bg-muted/30 p-3 rounded border text-center">
                        <div className="text-sm text-muted-foreground">Active Rules</div>
                        <div className="text-lg font-semibold">{rules.filter(r => r.active).length}</div>
                      </div>
                    </div>

                    {/* Quick Setup Suggestions */}
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-medium text-blue-800 mb-2">💡 Quick Setup Suggestions</h4>
                      <ul className="text-sm text-blue-700 space-y-1">
                        <li>• Add rules to control when this transition is allowed</li>
                        <li>• Configure events to automate actions during transition</li>
                        <li>• Consider adding field validation or approval requirements</li>
                        <li>• Set up notifications to keep stakeholders informed</li>
                      </ul>
                    </div>
                  </div>
                </TabsContent>

                {/* Tab 2: Rules */}
                <TabsContent value="rules" className="mt-6">
                  <WorkflowRulesConfiguration
                    rules={rules}
                    onRulesChange={setRules}
                    availableFields={availableFields}
                  />
                </TabsContent>

                {/* Tab 3: Events */}
                <TabsContent value="events" className="mt-6">
                  <WorkflowEventsConfiguration
                    events={events}
                    onEventsChange={setEvents}
                    availableFields={availableFields}
                    availableStatuses={availableStatuses}
                    taskTypeId={taskTypeId}
                  />
                </TabsContent>
              </Tabs>

              {/* Form Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t flex-shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  Update Connection
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
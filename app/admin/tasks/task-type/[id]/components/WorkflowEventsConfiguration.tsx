import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/app/shared-ui/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/app/shared-ui/components/ui/switch";
import { Trash2, Plus } from "lucide-react";
import { WorkflowEvent, WorkflowEventType } from "../types/workflowTypes";

interface WorkflowEventsConfigurationProps {
  events: WorkflowEvent[];
  onEventsChange: (events: WorkflowEvent[]) => void;
  availableFields?: any[];
  availableStatuses?: any[];
  taskTypeId?: number;
}

const eventTypes: { value: WorkflowEventType; label: string; description: string }[] = [
  {
    value: 'update_field',
    label: 'Update Field',
    description: 'Automatically update field values during transition'
  },
  {
    value: 'send_notification',
    label: 'Send Notification',
    description: 'Send in-app notifications to users'
  },
  {
    value: 'assign_user',
    label: 'Assign User',
    description: 'Automatically assign task to specific user or role'
  },
  {
    value: 'create_subtask',
    label: 'Create Subtask',
    description: 'Create subtasks automatically during transition'
  },
  {
    value: 'trigger_webhook',
    label: 'Trigger Webhook',
    description: 'Send HTTP request to external system'
  },
  {
    value: 'update_status',
    label: 'Update Status',
    description: 'Update other related items status'
  },
  {
    value: 'log_activity',
    label: 'Log Activity',
    description: 'Create activity log entries'
  },
  {
    value: 'send_email',
    label: 'Send Email',
    description: 'Send email notifications'
  }
];

export default function WorkflowEventsConfiguration({
  events,
  onEventsChange,
  availableFields = [],
  availableStatuses = [],
  taskTypeId
}: WorkflowEventsConfigurationProps) {
  const addEvent = () => {
    const newEvent: WorkflowEvent = {
      id: `event-${Date.now()}`,
      name: `Event ${events.length + 1}`,
      type: 'update_field',
      config: {},
      active: true
    };
    onEventsChange([...events, newEvent]);
  };

  const updateEvent = (index: number, updates: Partial<WorkflowEvent>) => {
    const updatedEvents = [...events];
    updatedEvents[index] = { ...updatedEvents[index], ...updates };
    onEventsChange(updatedEvents);
  };

  const removeEvent = (index: number) => {
    onEventsChange(events.filter((_, i) => i !== index));
  };

  const renderEventConfig = (event: WorkflowEvent, index: number) => {
    switch (event.type) {
      case 'update_field':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Field to Update</Label>
                <Select
                  value={event.config.field || ''}
                  onValueChange={(value) => {
                    updateEvent(index, {
                      config: { ...event.config, field: value }
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select field" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableFields.map((field) => (
                      <SelectItem key={field.id} value={field.name}>
                        {field.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>New Value</Label>
                <Input
                  value={event.config.value || ''}
                  onChange={(e) => {
                    updateEvent(index, {
                      config: { ...event.config, value: e.target.value }
                    });
                  }}
                  placeholder="New field value"
                />
              </div>
            </div>
          </div>
        );

      case 'send_notification':
        return (
          <div className="space-y-4">
            <div>
              <Label>Notification Recipients</Label>
              <Select
                value={event.config.recipients || ''}
                onValueChange={(value) => {
                  updateEvent(index, {
                    config: { ...event.config, recipients: value }
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select recipients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assignee">Assignee</SelectItem>
                  <SelectItem value="reporter">Reporter</SelectItem>
                  <SelectItem value="watchers">Watchers</SelectItem>
                  <SelectItem value="all_users">All Users</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {event.config.recipients === 'custom' && (
              <div>
                <Label>Custom Recipients (comma separated)</Label>
                <Input
                  value={event.config.customRecipients || ''}
                  onChange={(e) => {
                    updateEvent(index, {
                      config: { ...event.config, customRecipients: e.target.value }
                    });
                  }}
                  placeholder="user1@example.com, user2@example.com"
                />
              </div>
            )}
            <div>
              <Label>Notification Message</Label>
              <Textarea
                value={event.config.message || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, message: e.target.value }
                  });
                }}
                placeholder="Task has been moved to {{status.name}}"
                rows={3}
              />
            </div>
          </div>
        );

      case 'assign_user':
        return (
          <div className="space-y-4">
            <div>
              <Label>Assignment Type</Label>
              <Select
                value={event.config.assignmentType || ''}
                onValueChange={(value) => {
                  updateEvent(index, {
                    config: { ...event.config, assignmentType: value }
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select assignment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="specific_user">Specific User</SelectItem>
                  <SelectItem value="role">Role/Group</SelectItem>
                  <SelectItem value="round_robin">Round Robin</SelectItem>
                  <SelectItem value="reporter">Reporter</SelectItem>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(event.config.assignmentType === 'specific_user' || event.config.assignmentType === 'role') && (
              <div>
                <Label>
                  {event.config.assignmentType === 'specific_user' ? 'User Email' : 'Role/Group'}
                </Label>
                <Input
                  value={event.config.assignee || ''}
                  onChange={(e) => {
                    updateEvent(index, {
                      config: { ...event.config, assignee: e.target.value }
                    });
                  }}
                  placeholder={event.config.assignmentType === 'specific_user' ? 'user@example.com' : 'admin, developer'}
                />
              </div>
            )}
          </div>
        );

      case 'create_subtask':
        return (
          <div className="space-y-4">
            <div>
              <Label>Subtask Title Template</Label>
              <Input
                value={event.config.titleTemplate || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, titleTemplate: e.target.value }
                  });
                }}
                placeholder="Review: {{task.title}}"
              />
            </div>
            <div>
              <Label>Subtask Description Template</Label>
              <Textarea
                value={event.config.descriptionTemplate || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, descriptionTemplate: e.target.value }
                  });
                }}
                placeholder="Please review the task: {{task.title}}"
                rows={3}
              />
            </div>
            <div>
              <Label>Default Assignee</Label>
              <Input
                value={event.config.defaultAssignee || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, defaultAssignee: e.target.value }
                  });
                }}
                placeholder="user@example.com or leave empty"
              />
            </div>
          </div>
        );

      case 'trigger_webhook':
        return (
          <div className="space-y-4">
            <div>
              <Label>Webhook URL</Label>
              <Input
                value={event.config.url || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, url: e.target.value }
                  });
                }}
                placeholder="https://your-api.com/webhook"
              />
            </div>
            <div>
              <Label>HTTP Method</Label>
              <Select
                value={event.config.method || 'POST'}
                onValueChange={(value) => {
                  updateEvent(index, {
                    config: { ...event.config, method: value }
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="PATCH">PATCH</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Request Body (JSON)</Label>
              <Textarea
                value={event.config.body || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, body: e.target.value }
                  });
                }}
                placeholder='{"taskId": "{{task.id}}", "status": "{{status.name}}"}'
                rows={4}
              />
            </div>
          </div>
        );

      case 'send_email':
        return (
          <div className="space-y-4">
            <div>
              <Label>Email Recipients</Label>
              <Select
                value={event.config.recipients || ''}
                onValueChange={(value) => {
                  updateEvent(index, {
                    config: { ...event.config, recipients: value }
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select recipients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assignee">Assignee</SelectItem>
                  <SelectItem value="reporter">Reporter</SelectItem>
                  <SelectItem value="watchers">Watchers</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {event.config.recipients === 'custom' && (
              <div>
                <Label>Custom Recipients (comma separated)</Label>
                <Input
                  value={event.config.customRecipients || ''}
                  onChange={(e) => {
                    updateEvent(index, {
                      config: { ...event.config, customRecipients: e.target.value }
                    });
                  }}
                  placeholder="user1@example.com, user2@example.com"
                />
              </div>
            )}
            <div>
              <Label>Email Subject</Label>
              <Input
                value={event.config.subject || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, subject: e.target.value }
                  });
                }}
                placeholder="Task {{task.id}} moved to {{status.name}}"
              />
            </div>
            <div>
              <Label>Email Body</Label>
              <Textarea
                value={event.config.body || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, body: e.target.value }
                  });
                }}
                placeholder="The task has been moved to {{status.name}}..."
                rows={4}
              />
            </div>
          </div>
        );

      case 'log_activity':
        return (
          <div className="space-y-4">
            <div>
              <Label>Activity Message Template</Label>
              <Textarea
                value={event.config.messageTemplate || ''}
                onChange={(e) => {
                  updateEvent(index, {
                    config: { ...event.config, messageTemplate: e.target.value }
                  });
                }}
                placeholder="Task moved from {{from.status.name}} to {{to.status.name}}"
                rows={3}
              />
            </div>
          </div>
        );

      case 'update_status':
        return (
          <div className="space-y-4">
            <div>
              <Label>Target Status</Label>
              <Select
                value={event.config.targetStatus || ''}
                onValueChange={(value) => {
                  updateEvent(index, {
                    config: { ...event.config, targetStatus: value }
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select target status" />
                </SelectTrigger>
                <SelectContent>
                  {availableStatuses.map((status) => (
                    <SelectItem key={status.id} value={status.id.toString()}>
                      {status.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      default:
        return <div>No configuration needed</div>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Transition Events</h3>
        <Button onClick={addEvent} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          Add Event
        </Button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p>No events configured</p>
          <p className="text-sm">Events will be triggered when this transition occurs</p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event, index) => (
            <div key={event.id} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="flex-1">
                    <Label>Event Name</Label>
                    <Input
                      value={event.name}
                      onChange={(e) => updateEvent(index, { name: e.target.value })}
                      placeholder="Event name"
                    />
                  </div>
                  <div className="flex-1">
                    <Label>Event Type</Label>
                    <Select
                      value={event.type}
                      onValueChange={(value: WorkflowEventType) => 
                        updateEvent(index, { type: value, config: {} })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {eventTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            <div>
                              <div className="font-medium">{type.label}</div>
                              <div className="text-sm text-muted-foreground">{type.description}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={event.active}
                      onCheckedChange={(checked) => updateEvent(index, { active: checked })}
                    />
                    <Label>Active</Label>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeEvent(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {renderEventConfig(event, index)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
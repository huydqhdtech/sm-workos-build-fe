"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  Save,
  Shield,
  Users,
  Database,
  Bell,
  Clock,
  Archive,
} from "lucide-react";
import { toast } from "sonner";

export default function ProductionSettingsPage() {
  const [settings, setSettings] = React.useState({
    // General Settings
    defaultProductionStatus: "active",
    autoArchiveAfterDays: 365,
    enableNotifications: true,

    // Access Control
    requireApprovalForNewProductions: false,
    allowDepartmentSelfAssignment: true,
    allowRoleSelfAssignment: false,

    // Data Retention
    auditLogRetentionDays: 90,
    enableDataBackup: true,
    backupFrequency: "daily",

    // Notifications
    notifyOnProductionCreate: true,
    notifyOnProductionDelete: true,
    notifyOnProductionUpdate: false,

    // System Limits
    maxProductionsPerDepartment: 50,
    maxRolesPerProduction: 20,
    maxUsersPerProduction: 500,
  });

  const handleSaveSettings = () => {
    // In a real implementation, this would call an API
    toast.success("Settings saved successfully");
  };

  const handleResetToDefaults = () => {
    // Reset to default values
    setSettings({
      defaultProductionStatus: "active",
      autoArchiveAfterDays: 365,
      enableNotifications: true,
      requireApprovalForNewProductions: false,
      allowDepartmentSelfAssignment: true,
      allowRoleSelfAssignment: false,
      auditLogRetentionDays: 90,
      enableDataBackup: true,
      backupFrequency: "daily",
      notifyOnProductionCreate: true,
      notifyOnProductionDelete: true,
      notifyOnProductionUpdate: false,
      maxProductionsPerDepartment: 50,
      maxRolesPerProduction: 20,
      maxUsersPerProduction: 500,
    });
    toast.info("Settings reset to defaults");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Settings className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Production Settings
            </h1>
            <p className="text-gray-600">
              Configure global settings for production management
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={handleResetToDefaults}>
            Reset to Defaults
          </Button>
          <Button onClick={handleSaveSettings}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>General Settings</span>
            </CardTitle>
            <CardDescription>
              Configure basic production management settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="defaultStatus">Default Production Status</Label>
              <Select
                value={settings.defaultProductionStatus}
                onValueChange={(value) =>
                  setSettings({ ...settings, defaultProductionStatus: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="autoArchive">Auto-archive after (days)</Label>
              <Input
                id="autoArchive"
                type="number"
                value={settings.autoArchiveAfterDays}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    autoArchiveAfterDays: parseInt(e.target.value),
                  })
                }
                min="30"
                max="3650"
              />
              <p className="text-sm text-gray-500">
                Productions will be automatically archived after this many days
                of inactivity
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable Notifications</Label>
                <p className="text-sm text-gray-500">
                  Send system notifications for production events
                </p>
              </div>
              <Switch
                checked={settings.enableNotifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enableNotifications: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Access Control */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Access Control</span>
            </CardTitle>
            <CardDescription>
              Manage permissions and access controls
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Require Approval for New Productions</Label>
                <p className="text-sm text-gray-500">
                  New productions must be approved by an admin
                </p>
              </div>
              <Switch
                checked={settings.requireApprovalForNewProductions}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    requireApprovalForNewProductions: checked,
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Allow Department Self-Assignment</Label>
                <p className="text-sm text-gray-500">
                  Departments can assign themselves to productions
                </p>
              </div>
              <Switch
                checked={settings.allowDepartmentSelfAssignment}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    allowDepartmentSelfAssignment: checked,
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Allow Role Self-Assignment</Label>
                <p className="text-sm text-gray-500">
                  Users can assign themselves roles in productions
                </p>
              </div>
              <Switch
                checked={settings.allowRoleSelfAssignment}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, allowRoleSelfAssignment: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Data & Backup */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Data & Backup</span>
            </CardTitle>
            <CardDescription>
              Configure data retention and backup policies
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="auditRetention">Audit Log Retention (days)</Label>
              <Input
                id="auditRetention"
                type="number"
                value={settings.auditLogRetentionDays}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    auditLogRetentionDays: parseInt(e.target.value),
                  })
                }
                min="7"
                max="3650"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable Data Backup</Label>
                <p className="text-sm text-gray-500">
                  Automatically backup production data
                </p>
              </div>
              <Switch
                checked={settings.enableDataBackup}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enableDataBackup: checked })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="backupFreq">Backup Frequency</Label>
              <Select
                value={settings.backupFrequency}
                onValueChange={(value) =>
                  setSettings({ ...settings, backupFrequency: value })
                }
                disabled={!settings.enableDataBackup}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hourly">Hourly</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Notification Settings</span>
            </CardTitle>
            <CardDescription>
              Configure when to send notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Production Created</Label>
                <p className="text-sm text-gray-500">
                  Notify when new productions are created
                </p>
              </div>
              <Switch
                checked={settings.notifyOnProductionCreate}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    notifyOnProductionCreate: checked,
                  })
                }
                disabled={!settings.enableNotifications}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Production Updated</Label>
                <p className="text-sm text-gray-500">
                  Notify when productions are modified
                </p>
              </div>
              <Switch
                checked={settings.notifyOnProductionUpdate}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    notifyOnProductionUpdate: checked,
                  })
                }
                disabled={!settings.enableNotifications}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Production Deleted</Label>
                <p className="text-sm text-gray-500">
                  Notify when productions are deleted
                </p>
              </div>
              <Switch
                checked={settings.notifyOnProductionDelete}
                onCheckedChange={(checked) =>
                  setSettings({
                    ...settings,
                    notifyOnProductionDelete: checked,
                  })
                }
                disabled={!settings.enableNotifications}
              />
            </div>
          </CardContent>
        </Card>

        {/* System Limits */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>System Limits</span>
            </CardTitle>
            <CardDescription>
              Configure maximum limits for system resources
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="maxProductions">
                  Max Productions per Department
                </Label>
                <Input
                  id="maxProductions"
                  type="number"
                  value={settings.maxProductionsPerDepartment}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      maxProductionsPerDepartment: parseInt(e.target.value),
                    })
                  }
                  min="1"
                  max="1000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxRoles">Max Roles per Production</Label>
                <Input
                  id="maxRoles"
                  type="number"
                  value={settings.maxRolesPerProduction}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      maxRolesPerProduction: parseInt(e.target.value),
                    })
                  }
                  min="1"
                  max="100"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxUsers">Max Users per Production</Label>
                <Input
                  id="maxUsers"
                  type="number"
                  value={settings.maxUsersPerProduction}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      maxUsersPerProduction: parseInt(e.target.value),
                    })
                  }
                  min="1"
                  max="10000"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current System Status */}
      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
          <CardDescription>
            Current system health and statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">Active</div>
              <div className="text-sm text-green-600">System Status</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">99.9%</div>
              <div className="text-sm text-blue-600">Uptime</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                &lt;100ms
              </div>
              <div className="text-sm text-purple-600">Response Time</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">Latest</div>
              <div className="text-sm text-orange-600">Version</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

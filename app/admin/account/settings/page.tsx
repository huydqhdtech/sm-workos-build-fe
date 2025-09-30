"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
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
  Monitor, 
  Moon, 
  Sun, 
  Globe, 
  Bell, 
  Mail, 
  Smartphone,
  Save,
  RotateCcw,
  Palette,
  Volume2
} from "lucide-react";

interface SettingsData {
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'vi';
  notifications: {
    web: boolean;
    email: boolean;
    push: boolean;
    sound: boolean;
  };
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>({
    theme: 'system',
    language: 'en',
    notifications: {
      web: true,
      email: true,
      push: false,
      sound: true,
    }
  });

  const [originalSettings, setOriginalSettings] = useState<SettingsData>(settings);
  const [hasChanges, setHasChanges] = useState(false);

  // Check for changes
  useEffect(() => {
    const isChanged = JSON.stringify(settings) !== JSON.stringify(originalSettings);
    setHasChanges(isChanged);
  }, [settings, originalSettings]);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('user-settings');
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      setSettings(parsed);
      setOriginalSettings(parsed);
    }
  }, []);

  // Apply theme changes
  useEffect(() => {
    const root = window.document.documentElement;
    
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'light') {
      root.classList.remove('dark');
    } else {
      // System theme
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      if (systemTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [settings.theme]);

  const updateSettings = (key: keyof SettingsData, value: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const updateNotificationSettings = (key: keyof SettingsData['notifications'], value: boolean) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value
      }
    }));
  };

  const handleSave = () => {
    localStorage.setItem('user-settings', JSON.stringify(settings));
    setOriginalSettings(settings);
    setHasChanges(false);
    
    // Show success toast
    toast.success("Settings saved successfully!", {
      description: "Your preferences have been updated.",
      duration: 3000,
    });
  };

  const handleReset = () => {
    setSettings(originalSettings);
  };

  const getThemeIcon = (theme: string) => {
    switch (theme) {
      case 'light':
        return <Sun className="h-4 w-4" />;
      case 'dark':
        return <Moon className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  const getLanguageFlag = (lang: string) => {
    switch (lang) {
      case 'vi':
        return '🇻🇳';
      case 'en':
        return '🇺🇸';
      default:
        return '🌐';
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-gray-600 mt-2">Manage your application preferences</p>
          </div>
          
          {hasChanges && (
            <div className="flex gap-2">
              <Button onClick={handleReset} variant="outline" className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    Save Changes
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Save Settings</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to save these changes? This will update your preferences and they will be applied immediately.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSave}>Save Changes</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
        
        {hasChanges && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-700">You have unsaved changes</p>
          </div>
        )}
      </div>

      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="space-y-6">
          {/* Theme Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Theme
              </CardTitle>
              <CardDescription>
                Choose how the application looks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Theme Mode</Label>
                  <p className="text-sm text-gray-500">Select your preferred theme</p>
                </div>
                <Select
                  value={settings.theme}
                  onValueChange={(value: 'light' | 'dark' | 'system') => updateSettings('theme', value)}
                >
                  <SelectTrigger className="w-48">
                    <div className="flex items-center gap-2">
                      {getThemeIcon(settings.theme)}
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">
                      <div className="flex items-center gap-2">
                        <Sun className="h-4 w-4" />
                        Light
                      </div>
                    </SelectItem>
                    <SelectItem value="dark">
                      <div className="flex items-center gap-2">
                        <Moon className="h-4 w-4" />
                        Dark
                      </div>
                    </SelectItem>
                    <SelectItem value="system">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        System
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="grid grid-cols-3 gap-4">
                <div 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    settings.theme === 'light' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                  onClick={() => updateSettings('theme', 'light')}
                >
                  <div className="bg-white rounded p-2 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Sun className="h-3 w-3" />
                      <span className="text-xs font-medium">Light</span>
                    </div>
                    <div className="h-8 bg-gray-100 rounded"></div>
                  </div>
                </div>

                <div 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    settings.theme === 'dark' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                  onClick={() => updateSettings('theme', 'dark')}
                >
                  <div className="bg-gray-900 rounded p-2 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Moon className="h-3 w-3 text-white" />
                      <span className="text-xs font-medium text-white">Dark</span>
                    </div>
                    <div className="h-8 bg-gray-800 rounded"></div>
                  </div>
                </div>

                <div 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    settings.theme === 'system' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                  onClick={() => updateSettings('theme', 'system')}
                >
                  <div className="bg-gradient-to-r from-white to-gray-900 rounded p-2 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Monitor className="h-3 w-3" />
                      <span className="text-xs font-medium">System</span>
                    </div>
                    <div className="h-8 bg-gradient-to-r from-gray-100 to-gray-800 rounded"></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Language Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Language
              </CardTitle>
              <CardDescription>
                Select your preferred language
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Interface Language</Label>
                  <p className="text-sm text-gray-500">Choose the language for the interface</p>
                </div>
                <Select
                  value={settings.language}
                  onValueChange={(value: 'en' | 'vi') => updateSettings('language', value)}
                >
                  <SelectTrigger className="w-48">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getLanguageFlag(settings.language)}</span>
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">🇺🇸</span>
                        English
                      </div>
                    </SelectItem>
                    <SelectItem value="vi">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">🇻🇳</span>
                        Tiếng Việt
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          {/* Web Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Web Notifications
              </CardTitle>
              <CardDescription>
                Manage how you receive notifications in the browser
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium">Browser Notifications</Label>
                    {settings.notifications.web && <Badge variant="secondary">Active</Badge>}
                  </div>
                  <p className="text-sm text-gray-500">
                    Receive push notifications in your browser
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.web}
                  onCheckedChange={(checked) => updateNotificationSettings('web', checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-gray-500" />
                    <Label className="text-sm font-medium">Sound Notifications</Label>
                    {settings.notifications.sound && <Badge variant="secondary">On</Badge>}
                  </div>
                  <p className="text-sm text-gray-500">
                    Play sound when receiving notifications
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.sound}
                  onCheckedChange={(checked) => updateNotificationSettings('sound', checked)}
                  disabled={!settings.notifications.web}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-gray-500" />
                    <Label className="text-sm font-medium">Push Notifications</Label>
                    {settings.notifications.push && <Badge variant="secondary">On</Badge>}
                  </div>
                  <p className="text-sm text-gray-500">
                    Receive notifications on your mobile device
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.push}
                  onCheckedChange={(checked) => updateNotificationSettings('push', checked)}
                  disabled={!settings.notifications.web}
                />
              </div>
            </CardContent>
          </Card>

          {/* Email Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Notifications
              </CardTitle>
              <CardDescription>
                Manage email notification preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium">Email Notifications</Label>
                    {settings.notifications.email && <Badge variant="secondary">Active</Badge>}
                  </div>
                  <p className="text-sm text-gray-500">
                    Receive important updates via email
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.email}
                  onCheckedChange={(checked) => updateNotificationSettings('email', checked)}
                />
              </div>

              {settings.notifications.email && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-blue-900">Email notifications enabled</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        You&apos;ll receive notifications at your registered email address.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notification Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Notification Summary</CardTitle>
              <CardDescription>
                Current notification settings overview
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Web Notifications</span>
                  </div>
                  <Badge variant={settings.notifications.web ? "default" : "secondary"}>
                    {settings.notifications.web ? "On" : "Off"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Email Notifications</span>
                  </div>
                  <Badge variant={settings.notifications.email ? "default" : "secondary"}>
                    {settings.notifications.email ? "On" : "Off"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Sound</span>
                  </div>
                  <Badge variant={settings.notifications.sound ? "default" : "secondary"}>
                    {settings.notifications.sound ? "On" : "Off"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Push</span>
                  </div>
                  <Badge variant={settings.notifications.push ? "default" : "secondary"}>
                    {settings.notifications.push ? "On" : "Off"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      <Toaster position="top-right" />
    </div>
  );
}

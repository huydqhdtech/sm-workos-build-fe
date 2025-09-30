import React, { useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/shared-ui/components/ui/dialog";
import { Button } from "@/app/shared-ui/components/ui/button";
import { Input } from "@/app/shared-ui/components/ui/input";
import { Label } from "@/app/shared-ui/components/ui/label";
import { ScrollArea } from "@/app/shared-ui/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/shared-ui/components/ui/card";
import { Separator } from "@/app/shared-ui/components/ui/separator";

interface DataMappingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mappedValue: string) => void;
  initialValue?: string;
  fieldName: string;
  fieldType: 'text' | 'textarea';
}

// Sample JSON structure - this would be dynamic in real implementation
const sampleJsonStructure = {
  user: {
    id: "string",
    name: "string",
    email: "string",
    profile: {
      firstName: "string",
      lastName: "string",
      age: "number",
      address: {
        street: "string",
        city: "string",
        zipCode: "string"
      }
    }
  },
  task: {
    id: "string",
    title: "string",
    description: "string",
    status: "string",
    assignee: {
      id: "string",
      name: "string"
    }
  },
  system: {
    currentDate: "date",
    currentUser: "object",
    environment: "string"
  }
};

const DataMappingModal: React.FC<DataMappingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialValue = "",
  fieldName,
  fieldType,
}) => {
  const [inputValue, setInputValue] = useState(initialValue);
  const [draggedVariable, setDraggedVariable] = useState<string | null>(null);

  const handleDragStart = useCallback((variable: string) => {
    setDraggedVariable(variable);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedVariable(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (draggedVariable) {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement;
      const cursorPosition = target.selectionStart || inputValue.length;
      const newValue = 
        inputValue.slice(0, cursorPosition) + 
        `{{${draggedVariable}}}` + 
        inputValue.slice(cursorPosition);
      setInputValue(newValue);
    }
  }, [draggedVariable, inputValue]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const renderJsonStructure = (obj: any, prefix = ""): React.ReactNode => {
    return Object.entries(obj).map(([key, value]) => {
      const fullPath = prefix ? `${prefix}.${key}` : key;
      
      if (typeof value === "object" && value !== null) {
        return (
          <div key={fullPath} className="ml-2">
            <div className="font-medium text-sm text-blue-600 mb-1">
              {key}
            </div>
            {renderJsonStructure(value, fullPath)}
          </div>
        );
      }
      
      return (
        <div
          key={fullPath}
          draggable
          onDragStart={() => handleDragStart(fullPath)}
          onDragEnd={handleDragEnd}
          className="ml-4 p-1 text-xs cursor-move hover:bg-gray-100 rounded border-l-2 border-gray-200 hover:border-blue-300 transition-colors"
        >
          <span className="font-mono text-green-600">{key}</span>
          <span className="text-gray-500 ml-2">({String(value)})</span>
        </div>
      );
    });
  };

  const generatePreview = (value: string): string => {
    // Simple preview generation - replace variables with sample data
    let preview = value;
    const variablePattern = /\{\{([^}]+)\}\}/g;
    
    preview = preview.replace(variablePattern, (match, variable) => {
      // Generate sample data based on variable path
      if (variable.includes('name')) return 'John Doe';
      if (variable.includes('email')) return 'john@example.com';
      if (variable.includes('id')) return '123';
      if (variable.includes('title')) return 'Sample Task';
      if (variable.includes('date')) return '2025-09-29';
      if (variable.includes('status')) return 'Active';
      return `[${variable}]`;
    });
    
    return preview || 'Enter text above to see preview...';
  };

  const handleSave = () => {
    onSave(inputValue);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Map Data for {fieldName}</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-3 gap-4 h-[60vh]">
          {/* Column 1: JSON Structure */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Available Variables</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[45vh]">
                <div className="space-y-1">
                  {renderJsonStructure(sampleJsonStructure)}
                </div>
              </ScrollArea>
              <div className="text-xs text-gray-500 mt-2">
                Drag variables to the input field →
              </div>
            </CardContent>
          </Card>

          {/* Column 2: Input Field */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Input Field</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label className="text-xs">
                  Drag variables from the left panel or type manually:
                </Label>
                {fieldType === 'textarea' ? (
                  <textarea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    className="w-full h-[35vh] p-2 border rounded text-sm resize-none"
                    placeholder="Type your text here or drag variables from the left panel..."
                  />
                ) : (
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    className="w-full text-sm"
                    placeholder="Type your text here or drag variables from the left panel..."
                  />
                )}
                <div className="text-xs text-gray-500">
                  Variables will be wrapped in double curly braces: {`{{variable}}`}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Column 3: Preview */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[45vh]">
                <div className="bg-gray-50 p-3 rounded border text-sm whitespace-pre-wrap">
                  {generatePreview(inputValue)}
                </div>
              </ScrollArea>
              <div className="text-xs text-gray-500 mt-2">
                Preview with sample data
              </div>
            </CardContent>
          </Card>
        </div>

        <Separator />
        
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Mapping
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DataMappingModal;
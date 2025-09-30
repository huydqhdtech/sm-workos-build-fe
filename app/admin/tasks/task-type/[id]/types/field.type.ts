import { CustomFieldDto } from "@/auto/task-service";
import { AlignLeft, Calendar, CheckSquare, ChevronDown, Clock, Hash, Link, Tag, Type, Users } from "lucide-react";

export enum FieldGroup {
  System = 1,
  Description = 2,
  Context = 3,
  Custom = 4,
}

export interface FieldItemProps {
  field: CustomFieldDto;
  index: number;
}

export interface DroppableSectionProps {
  droppableId: string;
  title: string;
  fields: CustomFieldDto[];
  showDropZone?: boolean;
}

export const fieldTypes = [
  { type: "TEXT", name: "Short text", icon: Type, iconName: "Type" },
  { type: "TEXTAREA", name: "Paragraph", icon: AlignLeft, iconName: "AlignLeft" },
  { type: "DATE", name: "Date", icon: Calendar, iconName: "Calendar" },
  { type: "NUMBER", name: "Number", icon: Hash, iconName: "Hash" },
  { type: "DATETIME", name: "Time stamp", icon: Clock, iconName: "Clock" },
  { type: "MULTI_SELECT", name: "Labels", icon: Tag, iconName: "Tag" },
  { type: "SELECT", name: "Dropdown", icon: ChevronDown, iconName: "ChevronDown" },
  { type: "BOOLEAN", name: "Checkbox", icon: CheckSquare, iconName: "CheckSquare" },
  { type: "USER", name: "People", icon: Users, iconName: "Users" },
  { type: "URL", name: "URL", icon: Link, iconName: "Link" },
];
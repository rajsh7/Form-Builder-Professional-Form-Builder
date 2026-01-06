"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import SelectFieldSettings from "./fields/SelectFieldSettings";

interface Field {
  id: string;
  type: string;
  label: string;
  required?: boolean;
  options?: string[];
}

interface FieldSettingsPanelProps {
  field: Field;
  onUpdate: (updatedField: Field) => void;
}

export default function FieldSettingsPanel({ field, onUpdate }: FieldSettingsPanelProps) {
  const [label, setLabel] = useState(field.label || "");
  const [required, setRequired] = useState(!!field.required);

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLabel(e.target.value);
    onUpdate({ ...field, label: e.target.value });
  };

  const handleRequiredChange = (checked: boolean) => {
    setRequired(checked);
    onUpdate({ ...field, required: checked });
  };

  return (
    <div className="space-y-4 p-4 border-t">
      <div>
        <Label>Label *</Label>
        <Input
          value={label}
          onChange={handleLabelChange}
          placeholder="Field label"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label>Required field</Label>
        <Switch checked={required} onCheckedChange={handleRequiredChange} />
      </div>

      {/* Render additional settings based on type */}
      {field.type === "select" && (
        <SelectFieldSettings field={field} onUpdate={onUpdate} />
      )}
    </div>
  );
}

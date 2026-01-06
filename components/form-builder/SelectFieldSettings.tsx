"use client";

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea"; // ✅ FIXED: named import
import { Switch } from "@/components/ui/switch";

interface SelectFieldSettingsProps {
  field: {
    id: string;
    label: string;
    required: boolean;
    options: string[];
  };
  onChange: (updatedField: any) => void;
}

export default function SelectFieldSettings({
  field,
  onChange,
}: SelectFieldSettingsProps) {
  const [label, setLabel] = useState(field.label || "");
  const [required, setRequired] = useState(field.required || false);
  const [textareaValue, setTextareaValue] = useState(
    field.options?.join("\n") || ""
  );

  // Sync textarea and other properties to parent
  useEffect(() => {
    const lines = textareaValue
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line !== "");

    onChange({
      ...field,
      label,
      required,
      options: lines,
    });
  }, [label, required, textareaValue]);

  return (
    <div className="space-y-5">
      {/* Label */}
      <div>
        <Label htmlFor="field-label" className="text-sm font-medium">
          Label *
        </Label>
        <Input
          id="field-label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Enter field label"
          className="mt-1"
        />
      </div>

      {/* Required toggle */}
      <div className="flex items-center justify-between border p-2 rounded-md">
        <Label htmlFor="field-required">Required field</Label>
        <Switch
          id="field-required"
          checked={required}
          onCheckedChange={setRequired}
        />
      </div>

      {/* Options */}
      <div>
        <Label htmlFor="field-choices" className="text-sm font-medium">
          Options * (one per line)
        </Label>
        <Textarea
          id="field-choices"
          placeholder="Enter each option on a new line"
          rows={8}
          value={textareaValue}
          onChange={(e) => setTextareaValue(e.target.value)}
          className="font-mono text-sm mt-1"
        />
      </div>
    </div>
  );
}

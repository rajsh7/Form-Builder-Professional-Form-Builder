"use client";

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface SelectFieldSettingsProps {
  field: {
    id: string;
    label: string;
    type: string;
    options?: string[];
  };
  onUpdate: (updatedField: any) => void;
}

export default function SelectFieldSettings({ field, onUpdate }: SelectFieldSettingsProps) {
  const [optionsText, setOptionsText] = useState(
    (field.options || []).join("\n")
  );

  useEffect(() => {
    const lines = optionsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    onUpdate({
      ...field,
      options: lines,
    });
  }, [optionsText]);

  return (
    <div className="space-y-2 mt-4">
      <Label>Options * (one per line)</Label>
      <Textarea
        value={optionsText}
        onChange={(e) => setOptionsText(e.target.value)}
        placeholder={`Example:`}
        rows={5}
      />
      <p className="text-xs text-muted-foreground">
        Add one option per line.
      </p>
    </div>
  );
}

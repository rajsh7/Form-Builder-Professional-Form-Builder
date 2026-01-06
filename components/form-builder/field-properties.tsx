"use client";

import { useFormBuilder } from "./form-builder-context";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Plus, X } from "lucide-react";
import { FieldType } from "@/lib/form-builder-types";
import { useState } from "react";

export function FieldProperties() {
  const { selectedField, updateField } = useFormBuilder();
  const [newOption, setNewOption] = useState("");

  if (!selectedField) {
    return (
      <div className="w-80 border-l bg-muted/20 p-6 flex items-center justify-center">
        <p className="text-sm text-muted-foreground text-center">
          Select a field to edit its properties
        </p>
      </div>
    );
  }

  const isInputField = ![
    FieldType.HEADING,
    FieldType.PARAGRAPH,
    FieldType.DIVIDER,
    FieldType.SPACER,
  ].includes(selectedField.type);

  const hasOptions = [
    FieldType.SELECT,
    FieldType.RADIO,
    FieldType.CHECKBOX,
  ].includes(selectedField.type);

  const isLayoutField = [
    FieldType.HEADING,
    FieldType.PARAGRAPH,
  ].includes(selectedField.type);

  const hasSizeOption = [
    FieldType.HEADING,
    FieldType.SPACER,
  ].includes(selectedField.type);

  const addOption = () => {
    if (!newOption.trim()) return;
    const currentOptions = selectedField.options || [];
    updateField(selectedField.id, {
      options: [
        ...currentOptions,
        { label: newOption, value: newOption.toLowerCase().replace(/\s+/g, "_") },
      ],
    });
    setNewOption("");
  };

  const removeOption = (index: number) => {
    const currentOptions = selectedField.options || [];
    updateField(selectedField.id, {
      options: currentOptions.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="w-80 border-l bg-muted/20">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Field Properties</h2>
        <p className="text-sm text-muted-foreground">
          Configure selected field
        </p>
      </div>

      <ScrollArea className="h-[calc(100vh-200px)]">
        <div className="p-4 space-y-6">
          {/* Label */}
          <div className="space-y-2">
            <Label>Label</Label>
            <Input
              value={selectedField.label}
              onChange={(e) =>
                updateField(selectedField.id, { label: e.target.value })
              }
            />
          </div>

          {/* Content for layout fields */}
          {isLayoutField && (
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea
                value={selectedField.content || ""}
                onChange={(e) =>
                  updateField(selectedField.id, { content: e.target.value })
                }
                rows={4}
              />
            </div>
          )}

          {/* Placeholder for input fields */}
          {isInputField && selectedField.type !== FieldType.FILE && (
            <div className="space-y-2">
              <Label>Placeholder</Label>
              <Input
                value={selectedField.placeholder || ""}
                onChange={(e) =>
                  updateField(selectedField.id, { placeholder: e.target.value })
                }
              />
            </div>
          )}

          {/* Required toggle for input fields */}
          {isInputField && (
            <div className="flex items-center justify-between">
              <Label>Required Field</Label>
              <Switch
                checked={selectedField.required || false}
                onCheckedChange={(checked) =>
                  updateField(selectedField.id, { required: checked })
                }
              />
            </div>
          )}

          {/* Size option */}
          {hasSizeOption && (
            <div className="space-y-2">
              <Label>Size</Label>
              <Select
                value={selectedField.size || "medium"}
                onValueChange={(value) =>
                  updateField(selectedField.id, {
                    size: value as "small" | "medium" | "large",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Alignment for heading/paragraph */}
          {isLayoutField && (
            <div className="space-y-2">
              <Label>Alignment</Label>
              <Select
                value={selectedField.align || "left"}
                onValueChange={(value) =>
                  updateField(selectedField.id, {
                    align: value as "left" | "center" | "right",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Left</SelectItem>
                  <SelectItem value="center">Center</SelectItem>
                  <SelectItem value="right">Right</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Options for select, radio, checkbox */}
          {hasOptions && (
            <div className="space-y-3">
              <Label>Options</Label>
              <div className="space-y-2">
                {selectedField.options?.map((option, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input value={option.label} readOnly className="flex-1" />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add new option"
                  value={newOption}
                  onChange={(e) => setNewOption(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addOption();
                    }
                  }}
                />
                <Button onClick={addOption} size="icon" type="button">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <Separator />

          {/* Validation Rules */}
          {isInputField && (
            <>
              <div className="space-y-4">
                <Label className="text-base font-semibold">Validation Rules</Label>

                {selectedField.type === FieldType.TEXT && (
                  <>
                    <div className="space-y-2">
                      <Label>Min Length</Label>
                      <Input
                        type="number"
                        value={selectedField.minLength || ""}
                        onChange={(e) =>
                          updateField(selectedField.id, {
                            minLength: parseInt(e.target.value) || undefined,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Max Length</Label>
                      <Input
                        type="number"
                        value={selectedField.maxLength || ""}
                        onChange={(e) =>
                          updateField(selectedField.id, {
                            maxLength: parseInt(e.target.value) || undefined,
                          })
                        }
                      />
                    </div>
                  </>
                )}

                {selectedField.type === FieldType.NUMBER && (
                  <>
                    <div className="space-y-2">
                      <Label>Minimum Value</Label>
                      <Input
                        type="number"
                        value={selectedField.min || ""}
                        onChange={(e) =>
                          updateField(selectedField.id, {
                            min: parseInt(e.target.value) || undefined,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Maximum Value</Label>
                      <Input
                        type="number"
                        value={selectedField.max || ""}
                        onChange={(e) =>
                          updateField(selectedField.id, {
                            max: parseInt(e.target.value) || undefined,
                          })
                        }
                      />
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormField } from "@/lib/form-builder-types";
import { useFormBuilder } from "./form-builder-context";
import { FieldPreview } from "./field-preview";
import { cn } from "@/lib/utils";

interface DraggableFieldProps {
  field: FormField;
}

export function DraggableField({ field }: DraggableFieldProps) {
  const { deleteField, selectField, selectedField } = useFormBuilder();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isSelected = selectedField?.id === field.id;

  return (
    <div ref={setNodeRef} style={style} className="mb-2">
      <Card
        className={cn(
          "group relative overflow-hidden transition-all",
          isDragging && "opacity-50",
          isSelected && "ring-2 ring-primary"
        )}
        onClick={() => selectField(field)}
      >
        <div className="flex items-start gap-2 p-4">
          {/* Drag Handle */}
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing pt-1"
          >
            <GripVertical className="h-5 w-5 text-muted-foreground" />
          </div>

          {/* Field Preview */}
          <div className="flex-1 min-w-0">
            <FieldPreview field={field} />
          </div>

          {/* Actions */}
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                deleteField(field.id);
              }}
              className="h-8 w-8"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
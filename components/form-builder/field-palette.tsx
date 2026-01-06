"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { FORM_FIELDS } from "./field-components";
import { useFormBuilder } from "./form-builder-context";

export function FieldPalette() {
  const { addField } = useFormBuilder();

  const inputFields = FORM_FIELDS.filter((f) => f.category === "input");
  const layoutFields = FORM_FIELDS.filter((f) => f.category === "layout");

  const handleAddField = (field: typeof FORM_FIELDS[0]) => {
    addField({
      type: field.type,
      ...field.defaultProps,
    });
  };

  return (
    <div className="w-64 border-r bg-muted/20 p-4">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Add Fields</h2>
        <p className="text-sm text-muted-foreground">
          Click to add to form
        </p>
      </div>

      <ScrollArea className="h-[calc(100vh-200px)]">
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              Input Fields
            </h3>
            <div className="space-y-2">
              {inputFields.map((field) => (
                <Button
                  key={field.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleAddField(field)}
                >
                  <field.icon className="mr-2 h-4 w-4" />
                  {field.label}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              Layout Elements
            </h3>
            <div className="space-y-2">
              {layoutFields.map((field) => (
                <Button
                  key={field.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleAddField(field)}
                >
                  <field.icon className="mr-2 h-4 w-4" />
                  {field.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
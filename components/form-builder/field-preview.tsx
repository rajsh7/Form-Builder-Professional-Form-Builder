"use client";

import { FormField, FieldType } from "@/lib/form-builder-types";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface FieldPreviewProps {
  field: FormField;
  disabled?: boolean;
}

export function FieldPreview({ field, disabled = true }: FieldPreviewProps) {
  const renderField = () => {
    switch (field.type) {
      case FieldType.TEXT:
      case FieldType.EMAIL:
      case FieldType.NUMBER:
        return (
          <div className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Input
              type={field.type.toLowerCase()}
              placeholder={field.placeholder}
              disabled={disabled}
            />
          </div>
        );

      case FieldType.TEXTAREA:
        return (
          <div className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Textarea
              placeholder={field.placeholder}
              disabled={disabled}
              rows={3}
            />
          </div>
        );

      case FieldType.SELECT:
        return (
          <div className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Select disabled={disabled}>
              <SelectTrigger>
                <SelectValue placeholder={field.placeholder} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case FieldType.RADIO:
        return (
          <div className="space-y-3">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <RadioGroup disabled={disabled}>
              {field.options?.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={option.value} />
                  <Label htmlFor={option.value} className="font-normal">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        );

      case FieldType.CHECKBOX:
        return (
          <div className="space-y-3">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <div className="space-y-2">
              {field.options?.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox id={option.value} disabled={disabled} />
                  <Label htmlFor={option.value} className="font-normal">
                    {option.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        );

      case FieldType.DATE:
        return (
          <div className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Input type="date" disabled={disabled} />
          </div>
        );

      case FieldType.FILE:
        return (
          <div className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Input type="file" disabled={disabled} />
          </div>
        );

      case FieldType.HEADING:
        const headingSize = field.size === "large" ? "text-3xl" : field.size === "small" ? "text-xl" : "text-2xl";
        return (
          <h2
            className={cn(
              "font-bold",
              headingSize,
              field.align === "center" && "text-center",
              field.align === "right" && "text-right"
            )}
          >
            {field.content || field.label}
          </h2>
        );

      case FieldType.PARAGRAPH:
        return (
          <p
            className={cn(
              "text-sm text-muted-foreground",
              field.align === "center" && "text-center",
              field.align === "right" && "text-right"
            )}
          >
            {field.content || field.label}
          </p>
        );

      case FieldType.DIVIDER:
        return <Separator />;

      case FieldType.SPACER:
        const spacerHeight =
          field.size === "large" ? "h-12" : field.size === "small" ? "h-4" : "h-8";
        return <div className={spacerHeight} />;

      default:
        return <div>Unknown field type</div>;
    }
  };

  return <div className="w-full">{renderField()}</div>;
}
import { z } from "zod";
import { FormField, FieldType } from "@/lib/form-builder-types";

export function createFieldValidation(field: FormField) {
  let schema: z.ZodTypeAny;

  switch (field.type) {
    case FieldType.TEXT:
      schema = z.string();
      if (field.minLength) {
        schema = (schema as z.ZodString).min(
          field.minLength,
          `Minimum ${field.minLength} characters required`
        );
      }
      if (field.maxLength) {
        schema = (schema as z.ZodString).max(
          field.maxLength,
          `Maximum ${field.maxLength} characters allowed`
        );
      }
      if (field.pattern) {
        schema = (schema as z.ZodString).regex(
          new RegExp(field.pattern),
          "Invalid format"
        );
      }
      break;

    case FieldType.EMAIL:
      schema = z.string().email("Invalid email address");
      break;

    case FieldType.NUMBER:
      // ✅ Updated for Zod v3.23+: removed deprecated error options
      schema = z
        .coerce.number()
        .refine((val) => !isNaN(val), { message: "Must be a number" });

      if (field.min !== undefined) {
        schema = (schema as z.ZodNumber).min(field.min, {
          message: `Minimum value is ${field.min}`,
        });
      }
      if (field.max !== undefined) {
        schema = (schema as z.ZodNumber).max(field.max, {
          message: `Maximum value is ${field.max}`,
        });
      }
      break;

    case FieldType.TEXTAREA:
      schema = z.string();
      if (field.minLength) {
        schema = (schema as z.ZodString).min(
          field.minLength,
          `Minimum ${field.minLength} characters required`
        );
      }
      if (field.maxLength) {
        schema = (schema as z.ZodString).max(
          field.maxLength,
          `Maximum ${field.maxLength} characters allowed`
        );
      }
      break;

    case FieldType.SELECT:
    case FieldType.RADIO:
      const validOptions = field.options?.map((opt) => opt.value) || [];
      if (validOptions.length > 0) {
        schema = z.enum(validOptions as [string, ...string[]]).refine(
          (val) => !!val,
          { message: "Please select an option" }
        );
      } else {
        schema = z.string();
      }
      break;

    case FieldType.CHECKBOX:
      schema = z.array(z.string()).min(1, "Select at least one option");
      break;

    case FieldType.DATE:
      schema = z.string().refine((val) => !isNaN(Date.parse(val)), {
        message: "Invalid date",
      });
      break;

    case FieldType.FILE:
      schema = z.any();
      break;

    default:
      schema = z.any();
  }

  // Make field optional if not required
  if (!field.required) {
    schema = schema.optional();
  }

  return schema;
}

export function createFormValidationSchema(fields: FormField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  fields.forEach((field) => {
    // Skip non-input layout fields
    if (
      [
        FieldType.HEADING,
        FieldType.PARAGRAPH,
        FieldType.DIVIDER,
        FieldType.SPACER,
      ].includes(field.type)
    ) {
      return;
    }

    shape[field.id] = createFieldValidation(field);
  });

  return z.object(shape);
}

export type FormValidationSchema = z.infer<
  ReturnType<typeof createFormValidationSchema>
>;

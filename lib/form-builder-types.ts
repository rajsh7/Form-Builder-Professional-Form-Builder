export enum FieldType {
  // Input Fields
  TEXT = "TEXT",
  EMAIL = "EMAIL",
  NUMBER = "NUMBER",
  TEXTAREA = "TEXTAREA",
  SELECT = "SELECT",
  RADIO = "RADIO",
  CHECKBOX = "CHECKBOX",
  DATE = "DATE",
  FILE = "FILE",
  
  // Layout Fields
  HEADING = "HEADING",
  PARAGRAPH = "PARAGRAPH",
  DIVIDER = "DIVIDER",
  SPACER = "SPACER",
}

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: FormFieldOption[];
  order: number;
  
  // Layout specific
  content?: string;
  size?: "small" | "medium" | "large";
  align?: "left" | "center" | "right";
  
  // Validation
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
}

export interface FormBuilderField {
  id: string;
  type: FieldType;
  icon: any;
  label: string;
  category: "input" | "layout";
  defaultProps: Partial<FormField>;
}

export interface FormSchema {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
}
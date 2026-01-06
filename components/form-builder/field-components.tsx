import {
  Type,
  Mail,
  Hash,
  AlignLeft,
  List,
  Circle,
  CheckSquare,
  Calendar,
  Upload,
  Heading1,
  FileText,
  Minus,
  Space,
} from "lucide-react";
import { FieldType, FormBuilderField } from "@/lib/form-builder-types";

export const FORM_FIELDS: FormBuilderField[] = [
  // Input Fields
  {
    id: "text",
    type: FieldType.TEXT,
    icon: Type,
    label: "Text Input",
    category: "input",
    defaultProps: {
      label: "Text Field",
      placeholder: "Enter text...",
      required: false,
    },
  },
  {
    id: "email",
    type: FieldType.EMAIL,
    icon: Mail,
    label: "Email Input",
    category: "input",
    defaultProps: {
      label: "Email Address",
      placeholder: "example@email.com",
      required: false,
    },
  },
  {
    id: "number",
    type: FieldType.NUMBER,
    icon: Hash,
    label: "Number Input",
    category: "input",
    defaultProps: {
      label: "Number Field",
      placeholder: "Enter number...",
      required: false,
    },
  },
  {
    id: "textarea",
    type: FieldType.TEXTAREA,
    icon: AlignLeft,
    label: "Text Area",
    category: "input",
    defaultProps: {
      label: "Text Area",
      placeholder: "Enter multiple lines of text...",
      required: false,
    },
  },
  {
    id: "select",
    type: FieldType.SELECT,
    icon: List,
    label: "Dropdown Select",
    category: "input",
    defaultProps: {
      label: "Select Option",
      placeholder: "Choose an option...",
      required: false,
      options: [
        { label: "Option 1", value: "option1" },
        { label: "Option 2", value: "option2" },
        { label: "Option 3", value: "option3" },
      ],
    },
  },
  {
    id: "radio",
    type: FieldType.RADIO,
    icon: Circle,
    label: "Radio Group",
    category: "input",
    defaultProps: {
      label: "Radio Options",
      required: false,
      options: [
        { label: "Option 1", value: "option1" },
        { label: "Option 2", value: "option2" },
        { label: "Option 3", value: "option3" },
      ],
    },
  },
  {
    id: "checkbox",
    type: FieldType.CHECKBOX,
    icon: CheckSquare,
    label: "Checkbox Group",
    category: "input",
    defaultProps: {
      label: "Checkbox Options",
      required: false,
      options: [
        { label: "Option 1", value: "option1" },
        { label: "Option 2", value: "option2" },
        { label: "Option 3", value: "option3" },
      ],
    },
  },
  {
    id: "date",
    type: FieldType.DATE,
    icon: Calendar,
    label: "Date Picker",
    category: "input",
    defaultProps: {
      label: "Date",
      required: false,
    },
  },
  {
    id: "file",
    type: FieldType.FILE,
    icon: Upload,
    label: "File Upload",
    category: "input",
    defaultProps: {
      label: "Upload File",
      required: false,
    },
  },
  
  // Layout Fields
  {
    id: "heading",
    type: FieldType.HEADING,
    icon: Heading1,
    label: "Heading",
    category: "layout",
    defaultProps: {
      label: "Heading",
      content: "Heading Text",
      size: "medium",
      align: "left",
    },
  },
  {
    id: "paragraph",
    type: FieldType.PARAGRAPH,
    icon: FileText,
    label: "Paragraph",
    category: "layout",
    defaultProps: {
      label: "Paragraph",
      content: "This is a paragraph of text. You can add instructions or information here.",
      align: "left",
    },
  },
  {
    id: "divider",
    type: FieldType.DIVIDER,
    icon: Minus,
    label: "Divider",
    category: "layout",
    defaultProps: {
      label: "Divider",
    },
  },
  {
    id: "spacer",
    type: FieldType.SPACER,
    icon: Space,
    label: "Spacer",
    category: "layout",
    defaultProps: {
      label: "Spacer",
      size: "medium",
    },
  },
];
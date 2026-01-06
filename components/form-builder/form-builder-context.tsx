"use client";

import React, { createContext, useContext, useState } from "react";
import { FormField } from "@/lib/form-builder-types";
import { v4 as uuidv4 } from "uuid";

interface FormBuilderContextType {
  fields: FormField[];
  selectedField: FormField | null;
  addField: (field: Partial<FormField>) => void;
  updateField: (id: string, updates: Partial<FormField>) => void;
  deleteField: (id: string) => void;
  reorderFields: (startIndex: number, endIndex: number) => void;
  selectField: (field: FormField | null) => void;
  clearFields: () => void;
}

const FormBuilderContext = createContext<FormBuilderContextType | undefined>(
  undefined
);

export function FormBuilderProvider({ children }: { children: React.ReactNode }) {
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedField, setSelectedField] = useState<FormField | null>(null);

  const addField = (field: Partial<FormField>) => {
    const newField: FormField = {
      id: uuidv4(),
      type: field.type!,
      label: field.label || "New Field",
      order: fields.length,
      ...field,
    };
    setFields([...fields, newField]);
    setSelectedField(newField);
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields(
      fields.map((field) =>
        field.id === id ? { ...field, ...updates } : field
      )
    );
    if (selectedField?.id === id) {
      setSelectedField({ ...selectedField, ...updates });
    }
  };

  const deleteField = (id: string) => {
    setFields(fields.filter((field) => field.id !== id));
    if (selectedField?.id === id) {
      setSelectedField(null);
    }
  };

  const reorderFields = (startIndex: number, endIndex: number) => {
    const result = Array.from(fields);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    
    const reordered = result.map((field, index) => ({
      ...field,
      order: index,
    }));
    
    setFields(reordered);
  };

  const selectField = (field: FormField | null) => {
    setSelectedField(field);
  };

  const clearFields = () => {
    setFields([]);
    setSelectedField(null);
  };

  return (
    <FormBuilderContext.Provider
      value={{
        fields,
        selectedField,
        addField,
        updateField,
        deleteField,
        reorderFields,
        selectField,
        clearFields,
      }}
    >
      {children}
    </FormBuilderContext.Provider>
  );
}

export function useFormBuilder() {
  const context = useContext(FormBuilderContext);
  if (context === undefined) {
    throw new Error("useFormBuilder must be used within FormBuilderProvider");
  }
  return context;
}
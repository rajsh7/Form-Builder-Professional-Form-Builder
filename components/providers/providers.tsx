"use client";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { SkipToContent } from "@/components/skip-to-content";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <SkipToContent />
      <div id="main-content">{children}</div>
      <Toaster />
    </ThemeProvider>
  );
}
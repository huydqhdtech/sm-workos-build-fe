"use client";

import type React from "react";
import { useEffect } from "react";
import { ProductionsSidebar } from "./_sidebar";
import { useSidebar } from "../sidebar-provider";

export default function ProductionsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { setSidebarContent } = useSidebar();

  useEffect(() => {
    setSidebarContent(<ProductionsSidebar />);

    // Cleanup when component unmounts
    return () => {
      setSidebarContent(null);
    };
  }, [setSidebarContent]);

  return <>{children}</>;
}

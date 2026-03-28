"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { ConnectionsExplorer } from "@/components/connectionsExplorer/ConnectionsExplorer";
import { ResourcesExplorer } from "@/components/resourcesExplorer/ResourcesExplorer";

export const FilePicker = () => {
  return (
    <SidebarProvider className="flex flex-col flex-1 lg:flex-row overflow-hidden">
      <ConnectionsExplorer />
      <div className="flex flex-col flex-1 overflow-hidden">
        <ResourcesExplorer />
      </div>
    </SidebarProvider>
  );
};

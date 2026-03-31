"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { ConnectionsExplorer } from "@/components/connectionsExplorer";
import { ResourcesExplorer } from "@/components/resourcesExplorer";
import { ResourcesProvider } from "@/components/resourcesExplorer/context";

export const FilePicker = () => (
  <SidebarProvider className="flex flex-col flex-1 min-h-0 lg:flex-row overflow-hidden">
    <ConnectionsExplorer />
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <ResourcesProvider>
        <ResourcesExplorer />
      </ResourcesProvider>
    </div>
  </SidebarProvider>
);

"use client";

import { useConnections } from "@/hooks";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useRouter, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Cable } from "lucide-react";

export const ConnectionsExplorer = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { data: connectionsData, isLoading } = useConnections();
  const connections = connectionsData?.data ?? [];

  const connectionId =
    searchParams.get("connection") ?? connections[0]?.connectionId ?? null;

  const setConnectionId = (id: string) => {
    const params = new URLSearchParams();
    params.set("connection", id);
    router.push(`?${params.toString()}`);
  };

  return (
    <>
      {/* Desktop sidebar */}
      <Sidebar collapsible="none" className="hidden lg:flex border-r">
        <SidebarContent>
          <SidebarHeader>
            <div className="flex gap-2 align-center">
              <Cable className="h-4 w-4 text-primary my-auto" />
              <span className="text-sm font-medium text-primary">
                Connections
              </span>
            </div>
          </SidebarHeader>
          <SidebarMenu>
            {isLoading ? (
              <div className="flex flex-col gap-1 px-2 py-1">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full rounded-md" />
                ))}
              </div>
            ) : (
              connections.map((connection) => (
                <SidebarMenuItem key={connection.connectionId}>
                  <SidebarMenuButton
                    className="p-2 text-sm h-full rounded-none"
                    isActive={connectionId === connection.connectionId}
                    onClick={() => setConnectionId(connection.connectionId)}
                  >
                    {connection.name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))
            )}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>

      {/* Mobile select */}
      <div className="lg:hidden px-4 py-3 border-b shrink-0">
        <div className="flex gap-2 align-center mb-2">
          <Cable className="h-4 w-4 text-primary my-auto" />
          <span className="text-sm font-medium text-primary">Connections</span>
        </div>
        {isLoading ? (
          <Skeleton className="h-9 w-full rounded-md" />
        ) : (
          <Select
            value={connectionId ?? ""}
            onValueChange={(value) => setConnectionId(value)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a connection" />
            </SelectTrigger>
            <SelectContent position="popper">
              {connections.map((connection) => (
                <SelectItem
                  key={connection.connectionId}
                  value={connection.connectionId}
                >
                  {connection.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </>
  );
};

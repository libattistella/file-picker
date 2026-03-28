"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Home } from "lucide-react";
import { Fragment } from "react";
import { ResourcesBreadcrumbProps } from "./types";

export const ResourcesBreadcrumb = ({
  trail = [],
  onNavigate,
}: ResourcesBreadcrumbProps) => {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          {trail.length > 0 ? (
            <BreadcrumbLink
              className="cursor-pointer flex items-center gap-1"
              onClick={() => onNavigate(null)}
            >
              <Home className="size-3.5" />
              Root
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage className="flex items-center gap-1">
              <Home className="size-3.5" />
              Root
            </BreadcrumbPage>
          )}
        </BreadcrumbItem>

        {trail.map((segment, index) => {
          const isLast = index === trail.length - 1;
          return (
            <Fragment key={segment.id}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{segment.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    className="cursor-pointer"
                    onClick={() => onNavigate(index)}
                  >
                    {segment.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

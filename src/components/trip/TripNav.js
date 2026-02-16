"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function NavItem({ href, children }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ variant: isActive ? "default" : "outline", size: "sm" }),
        "rounded-full"
      )}
    >
      {children}
    </Link>
  );
}

export default function TripNav({ tripId }) {
  return (
    <nav className="flex flex-wrap gap-2">
      <NavItem href={`/trip/${tripId}`}>Overview</NavItem>
      <NavItem href={`/trip/${tripId}/add-expense`}>Add expense</NavItem>
      <NavItem href={`/trip/${tripId}/balances`}>Balances</NavItem>
      <NavItem href={`/trip/${tripId}/settlements`}>Settlements</NavItem>
      <NavItem href="/dashboard">Back to dashboard</NavItem>
    </nav>
  );
}

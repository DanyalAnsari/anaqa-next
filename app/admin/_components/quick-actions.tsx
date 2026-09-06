import Link from "next/link";
import { Package, Plus, ShoppingBag, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface QuickActionsProps {
  lowStockCount?: number;
}

export function QuickActions({ lowStockCount = 0 }: QuickActionsProps) {
  const actions = [
    { label: "Add product", href: "/admin/products/new", icon: Plus },
    { label: "Review orders", href: "/admin/orders", icon: ShoppingBag },
    { label: "Manage catalog", href: "/admin/products", icon: Package },
    { label: "View customers", href: "/admin/customers", icon: Users },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
        <CardDescription>Common store tasks.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        {actions.map(({ label, href, icon: Icon }) => (
          <Button
            key={href}
            asChild
            variant="outline"
            className="justify-start"
          >
            <Link href={href}>
              <Icon data-icon="inline-start" />
              {label}
              {label === "Manage catalog" && lowStockCount > 0 && (
                <Badge variant="destructive" className="ml-auto">
                  {lowStockCount}
                </Badge>
              )}
            </Link>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}

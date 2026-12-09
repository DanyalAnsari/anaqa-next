import { Card, CardContent } from "@/components/ui/card";
import { Users, UserCheck, Ban, ShieldCheck } from "lucide-react";

interface StatsCardsProps {
  stats: {
    total: number;
    active: number;
    banned: number;
    verified: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      label: "Total Users",
      value: stats.total,
      icon: Users,
      color: "text-info",
      bg: "bg-info/10",
    },
    {
      label: "Active",
      value: stats.active,
      icon: UserCheck,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      label: "Banned",
      value: stats.banned,
      icon: Ban,
      color: "text-destructive",
      bg: "bg-destructive/10",
    },
    {
      label: "Verified",
      value: stats.verified,
      icon: ShieldCheck,
      color: "text-info",
      bg: "bg-info/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full ${card.bg} flex items-center justify-center`}
              >
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <div>
                <p className="text-2xl font-semibold">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

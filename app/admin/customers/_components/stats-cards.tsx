import { Users, UserCheck, Ban, ShieldCheck } from "lucide-react";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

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
    },
    {
      label: "Active",
      value: stats.active,
      icon: UserCheck,
    },
    {
      label: "Banned",
      value: stats.banned,
      icon: Ban,
    },
    {
      label: "Verified",
      value: stats.verified,
      icon: ShieldCheck,
    },
  ];

  return (
    <StatCardGrid>
      {cards.map((card) => (
        <StatCard key={card.label} label={card.label} value={card.value} icon={card.icon} />
      ))}
    </StatCardGrid>
  );
}

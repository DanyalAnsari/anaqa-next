import { Card, CardContent } from "@/components/ui/card";
import { Clock, Bell, Users } from "lucide-react";
import { parsePage } from "@/lib/validations/common";
import {
	getWaitlist,
	getWaitlistStats,
	type WaitlistFilters,
} from "./_lib/queries";
import { WaitlistTable } from "./_components/waitlist-table";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

interface PageProps {
	searchParams: Promise<{ status?: string; page?: string }>;
}

export default async function WaitlistPage({ searchParams }: PageProps) {
	const params = await searchParams;
	const page = parsePage(params.page);

	const [data, stats] = await Promise.all([
		getWaitlist({
			status: params.status as WaitlistFilters["status"],
			page,
		}),
		getWaitlistStats(),
	]);

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl">Waitlist</h1>
				<p className="text-muted-foreground text-sm">
					Manage product waitlist notifications.
				</p>
			</div>

			<StatCardGrid className="xl:grid-cols-3">
				{[
					{
						label: "Total",
						value: stats.total,
						icon: Users,
					},
					{
						label: "Waiting",
						value: stats.pending,
						icon: Clock,
					},
					{
						label: "Notified",
						value: stats.notified,
						icon: Bell,
					},
				].map((s) => (
				  <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} />
				))}
				</StatCardGrid>

			<Card>
				<CardContent className="pt-6">
					<WaitlistTable {...data} />
				</CardContent>
			</Card>
		</div>
	);
}

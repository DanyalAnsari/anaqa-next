import { requireUserSession } from "@/lib/auth/server";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileForm } from "./_components/profile-form";
import { AvatarUpload } from "./_components/avatar-upload";
import { SecuritySettings } from "./_components/security-setting";
import { DangerZone } from "./_components/danger-zone";
import { Metadata } from "next";

export const metadata: Metadata = {
	title: "Profile Settings | Anaqa",
	description: "Manage your personal profile and account security settings.",
};

import { PageHeader } from "@/components/shared/page-header";

export default async function ProfilePage() {
	const session = await requireUserSession("/auth/sign-in");
	const user = session.user;

	return (
		<div className="space-y-8">
			{/* Header */}
			<PageHeader title="Profile Settings" description="Manage your account settings, security, and preferences." />

			<Tabs defaultValue="profile" className="space-y-6">
				<TabsList variant="line" className="w-full justify-start border-b">
					<TabsTrigger value="profile" className="flex-none px-4">Profile</TabsTrigger>
					<TabsTrigger value="security" className="flex-none px-4">Security</TabsTrigger>
				</TabsList>

				<TabsContent
					value="profile"
					className="space-y-8 focus-visible:outline-none focus-visible:ring-0"
				>
					{/* Personal Information */}
					<Card className="border-border bg-card overflow-hidden rounded-md">
						<CardHeader className="border-b pb-4">
							<CardTitle className="font-serif text-2xl font-normal">
								Personal Information
							</CardTitle>
							<CardDescription>
								Update your name, profile photo or personal avatar and contact
								details.
							</CardDescription>
						</CardHeader>
						<CardContent className="pt-6">
							<AvatarUpload user={user} />
							<ProfileForm user={user} />
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent
					value="security"
					className="space-y-8 focus-visible:outline-none focus-visible:ring-0"
				>
					{/* Security Settings */}
					<Card className="border-border bg-card overflow-hidden rounded-md">
						<CardHeader className="border-b pb-4">
							<CardTitle className="font-serif text-2xl font-normal">Security</CardTitle>
							<CardDescription>
								Manage your password and security settings.
							</CardDescription>
						</CardHeader>
						<CardContent className="pt-6">
							<SecuritySettings user={user} />
						</CardContent>
					</Card>

					{/* Danger Zone */}
					<Card className="border-border bg-card overflow-hidden rounded-md">
						<CardHeader className="py-4 border-b border-destructive/10 bg-destructive/5">
							<CardTitle className="text-lg font-medium text-destructive">
								Danger Zone
							</CardTitle>
							<CardDescription className="text-destructive/80">
								Irreversible and destructive actions.
							</CardDescription>
						</CardHeader>
						<CardContent className="pt-6">
							<DangerZone />
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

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

import { ShinyText } from "@/components/ui/shiny-text";

export default async function ProfilePage() {
	const session = await requireUserSession("/auth/sign-in");
	const user = session.user;

	return (
		<div className="space-y-8 animate-in fade-in duration-500">
			{/* Header */}
			<div className="border-b pb-6">
				<h1
					className="text-2xl md:text-3xl font-normal tracking-tight"
					style={{ fontFamily: "var(--font-serif)" }}
				>
					Profile <ShinyText text="Settings" shineColor="rgba(212, 175, 55, 0.95)" />
				</h1>
				<p className="text-muted-foreground text-sm mt-1">
					Manage your account settings, security, and preferences.
				</p>
			</div>

			<Tabs defaultValue="profile" className="space-y-6">
				<TabsList className="bg-secondary/50 rounded-full p-1 h-11">
					<TabsTrigger value="profile" className="rounded-full px-5">Profile</TabsTrigger>
					<TabsTrigger value="security" className="rounded-full px-5">Security</TabsTrigger>
				</TabsList>

				<TabsContent
					value="profile"
					className="space-y-8 focus-visible:outline-none focus-visible:ring-0"
				>
					{/* Personal Information */}
					<Card className="border-border/50 bg-background/50 backdrop-blur-sm overflow-hidden rounded-2xl shadow-xs">
						<CardHeader className="py-4 border-b border-border/10 bg-muted/30">
							<CardTitle className="text-lg font-medium">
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
					<Card className="border-border/50 bg-background/50 backdrop-blur-sm overflow-hidden rounded-2xl shadow-xs">
						<CardHeader className="py-4 border-b border-border/10 bg-muted/30">
							<CardTitle className="text-lg font-medium">Security</CardTitle>
							<CardDescription>
								Manage your password and security settings.
							</CardDescription>
						</CardHeader>
						<CardContent className="pt-6">
							<SecuritySettings user={user} />
						</CardContent>
					</Card>

					{/* Danger Zone */}
					<Card className="border-border/50 bg-background/50 backdrop-blur-sm overflow-hidden rounded-2xl shadow-xs">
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

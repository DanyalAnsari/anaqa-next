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

export default async function ProfilePage() {
	const session = await requireUserSession("/auth/sign-in");
	const user = session.user;

	return (
		<div className="space-y-8 animate-in fade-in duration-500">
			{/* Header */}
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
				<p className="text-muted-foreground mt-1">
					Manage your account settings, security, and preferences.
				</p>
			</div>

			<Tabs defaultValue="profile" className="space-y-6">
				<TabsList className="bg-secondary/50">
					<TabsTrigger value="profile">Profile</TabsTrigger>
					<TabsTrigger value="security">Security</TabsTrigger>
				</TabsList>

				<TabsContent
					value="profile"
					className="space-y-8 focus-visible:outline-none focus-visible:ring-0"
				>
					{/* Avatar Section */}
					<Card className="border-border/50 bg-background/50 backdrop-blur-sm overflow-hidden">
						<CardHeader className="pb-4 border-b border-border/10 bg-muted/30">
							<CardTitle className="text-lg font-medium">
								Profile Picture
							</CardTitle>
							<CardDescription>
								Update your profile photo and personal avatar.
							</CardDescription>
						</CardHeader>
						<CardContent className="pt-6">
							<AvatarUpload user={user} />
						</CardContent>
					</Card>

					{/* Personal Information */}
					<Card className="border-border/50 bg-background/50 backdrop-blur-sm overflow-hidden">
						<CardHeader className="pb-4 border-b border-border/10 bg-muted/30">
							<CardTitle className="text-lg font-medium">
								Personal Information
							</CardTitle>
							<CardDescription>
								Update your name and contact details.
							</CardDescription>
						</CardHeader>
						<CardContent className="pt-6">
							<ProfileForm user={user} />
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent
					value="security"
					className="space-y-8 focus-visible:outline-none focus-visible:ring-0"
				>
					{/* Security Settings */}
					<Card className="border-border/50 bg-background/50 backdrop-blur-sm overflow-hidden">
						<CardHeader className="pb-4 border-b border-border/10 bg-muted/30">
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
					<Card className="border-destructive/30 bg-destructive/5 backdrop-blur-sm overflow-hidden">
						<CardHeader className="pb-4 border-b border-destructive/10">
							<CardTitle className="text-lg font-medium text-destructive">
								Danger Zone
							</CardTitle>
							<CardDescription>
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

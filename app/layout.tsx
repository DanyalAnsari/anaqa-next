import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import { BRAND } from "@/constants";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const fraunces = Fraunces({
	variable: "--font-fraunces",
	subsets: ["latin"],
	axes: ["opsz", "SOFT"],
	style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: `${BRAND} | Premium Modest Fashion`,
	description: `${BRAND} - Premium modest fashion for the modern woman`,
};

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" data-scroll-behaviour="smooth" suppressHydrationWarning>
			<body
				className={`${geistSans.variable} ${fraunces.variable} ${geistMono.variable} antialiased`}
			>
				<Providers>
					{children}
					<Toaster position="bottom-right" richColors />
				</Providers>
			</body>
		</html>
	);
}

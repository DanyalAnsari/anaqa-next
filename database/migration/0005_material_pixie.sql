CREATE TABLE "contact_message" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "category" ADD COLUMN IF NOT EXISTS "image_file_path" text;--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN IF NOT EXISTS "thumbnail" text DEFAULT '' NOT NULL;
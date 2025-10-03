ALTER TABLE `classes` ADD `shift` text DEFAULT 'first' NOT NULL;--> statement-breakpoint
ALTER TABLE `rooms` ADD `subject_restrictions` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `rooms` DROP COLUMN `capacity`;--> statement-breakpoint
ALTER TABLE `rooms` DROP COLUMN `equipment`;
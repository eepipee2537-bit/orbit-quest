CREATE TABLE `rooms` (
  `pin` text PRIMARY KEY NOT NULL,
  `data` text NOT NULL,
  `revision` integer NOT NULL DEFAULT 0,
  `expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `rooms_expires_at` ON `rooms` (`expires_at`);

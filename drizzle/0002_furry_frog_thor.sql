CREATE TABLE `login_attempts` (
	`client_key` text PRIMARY KEY NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`window_started` integer NOT NULL,
	CONSTRAINT "login_attempts_nonnegative" CHECK("login_attempts"."attempts" >= 0)
);

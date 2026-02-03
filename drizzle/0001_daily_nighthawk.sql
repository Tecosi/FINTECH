CREATE TABLE `logigrammes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`processusId` varchar(64) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`code` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `logigrammes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `processus` (
	`id` varchar(64) NOT NULL,
	`code` varchar(64) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`categorie` enum('metier','support','pilotage') NOT NULL,
	`responsable` varchar(255) NOT NULL,
	`objectif` text NOT NULL,
	`description` text NOT NULL,
	`entrees` text NOT NULL,
	`sorties` text NOT NULL,
	`etapes` text NOT NULL,
	`indicateurs` text NOT NULL,
	`documents` text NOT NULL,
	`problemes` text NOT NULL,
	`solutions` text NOT NULL,
	`logigramme` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `processus_id` PRIMARY KEY(`id`)
);

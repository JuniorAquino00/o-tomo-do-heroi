CREATE TABLE `achievements` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`characterId` varchar(64),
	`name` varchar(255) NOT NULL,
	`description` text,
	`iconType` varchar(50),
	`unlockedAt` timestamp DEFAULT (now()),
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campaignMembers` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`role` enum('owner','player') NOT NULL DEFAULT 'player',
	`joinedAt` timestamp DEFAULT (now()),
	CONSTRAINT `campaignMembers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campaigns` (
	`id` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`ownerId` varchar(64) NOT NULL,
	`shareCode` varchar(32),
	`isActive` enum('true','false') NOT NULL DEFAULT 'true',
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()),
	CONSTRAINT `campaigns_id` PRIMARY KEY(`id`),
	CONSTRAINT `campaigns_shareCode_unique` UNIQUE(`shareCode`)
);
--> statement-breakpoint
CREATE TABLE `characters` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`race` varchar(100),
	`class` varchar(100),
	`level` varchar(10) DEFAULT '1',
	`hp` varchar(10) DEFAULT '10',
	`maxHp` varchar(10) DEFAULT '10',
	`ac` varchar(10) DEFAULT '10',
	`stats` text,
	`inventory` text,
	`spells` text,
	`portraitUrl` text,
	`experience` varchar(10) DEFAULT '0',
	`proficiencies` text,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `characters_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `combatEntities` (
	`id` varchar(64) NOT NULL,
	`encounterId` varchar(64) NOT NULL,
	`characterId` varchar(64),
	`name` varchar(255) NOT NULL,
	`entityType` enum('player','monster','npc') NOT NULL,
	`hp` varchar(10) NOT NULL,
	`maxHp` varchar(10) NOT NULL,
	`ac` varchar(10) NOT NULL,
	`initiative` varchar(10) NOT NULL,
	`conditions` text,
	`position` varchar(10),
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `combatEntities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `diceRolls` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`characterId` varchar(64),
	`diceType` varchar(10) NOT NULL,
	`result` varchar(10) NOT NULL,
	`modifier` varchar(10) DEFAULT '0',
	`purpose` varchar(255),
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `diceRolls_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `encounters` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`name` varchar(255),
	`isActive` enum('true','false') NOT NULL DEFAULT 'true',
	`turnOrder` text,
	`currentTurn` varchar(10) DEFAULT '0',
	`round` varchar(10) DEFAULT '1',
	`encounterNotes` text,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `encounters_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `items` (
	`id` varchar(64) NOT NULL,
	`characterId` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`imageUrl` text,
	`itemType` enum('weapon','armor','potion','tool','treasure','other') NOT NULL,
	`quantity` varchar(10) DEFAULT '1',
	`equipped` enum('true','false') NOT NULL DEFAULT 'false',
	`properties` text,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `journalEntries` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`sessionNumber` varchar(10),
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `journalEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `locations` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`imageUrl` text,
	`locationType` enum('city','dungeon','wilderness','building','other') NOT NULL,
	`visitedAt` timestamp DEFAULT (now()),
	CONSTRAINT `locations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`userId` varchar(64),
	`characterId` varchar(64),
	`content` text NOT NULL,
	`type` enum('player','dm','system','combat') NOT NULL DEFAULT 'player',
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `npcs` (
	`id` varchar(64) NOT NULL,
	`campaignId` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`imageUrl` text,
	`relationship` varchar(100),
	`metAt` timestamp DEFAULT (now()),
	CONSTRAINT `npcs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp DEFAULT (now()),
	`lastSignedIn` timestamp DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`)
);

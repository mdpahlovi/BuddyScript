-- =====================================================================
-- Seed data for User / Post / Comment / PostLike / CommentLike schema
-- 6 users, 12 posts, comments (with replies), post likes, comment likes
-- =====================================================================

BEGIN;

-- Optional: needed only if you want gen_random_uuid() elsewhere.
-- Not required here since we use fixed literal UUIDs for reproducibility.
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------
-- Clean slate (safe order due to FKs / ON DELETE CASCADE, but explicit
-- is clearer). Comment out if you don't want this to be destructive.
-- ---------------------------------------------------------------------
TRUNCATE TABLE
	"comment_like",
	"post_like",
	"comment",
	"post",
	"session",
	"user"
RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------------------
-- USERS (6)
-- ---------------------------------------------------------------------
INSERT INTO "user" (
	id,
	"firstName",
	"lastName",
	email,
	password,
	image,
	"createdAt",
	"updatedAt"
) VALUES
	(
		'a0000000-0000-0000-0000-000000000001',
		'MD',
		'Pahlovi',
		'mdpahlovi@gmail.com',
		'$2b$12$FbIBLZdssSHRDHFBhxU2buZVW06PvkUahWaj3s8aIrSaxJSCIcXZq',
		'',
		now() - interval '30 days',
		now() - interval '30 days'
	),
	(
		'a0000000-0000-0000-0000-000000000002',
		'Nida',
		'Abrar',
		'nidaabrar@gmail.com',
		'$2b$12$FbIBLZdssSHRDHFBhxU2buZVW06PvkUahWaj3s8aIrSaxJSCIcXZq',
		'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=256&h=256&fit=crop&q=80',
		now() - interval '29 days',
		now() - interval '29 days'
	),
	(
		'a0000000-0000-0000-0000-000000000003',
		'Sofia',
		'Rahman',
		'sofiarahman@gmail.com',
		'$2b$12$FbIBLZdssSHRDHFBhxU2buZVW06PvkUahWaj3s8aIrSaxJSCIcXZq',
		'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=256&h=256&fit=crop&q=80',
		now() - interval '28 days',
		now() - interval '28 days'
	),
	(
		'a0000000-0000-0000-0000-000000000004',
		'Noah',
		'Ibrahim',
		'noahibrahim@gmail.com',
		'$2b$12$FbIBLZdssSHRDHFBhxU2buZVW06PvkUahWaj3s8aIrSaxJSCIcXZq',
		'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=256&h=256&fit=crop&q=80',
		now() - interval '27 days',
		now() - interval '27 days'
	),
	(
		'a0000000-0000-0000-0000-000000000005',
		'Nabiha',
		'Jahan',
		'nabihajahan@gmail.com',
		'$2b$12$FbIBLZdssSHRDHFBhxU2buZVW06PvkUahWaj3s8aIrSaxJSCIcXZq',
		'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=256&h=256&fit=crop&q=80',
		now() - interval '26 days',
		now() - interval '26 days'
	),
	(
		'a0000000-0000-0000-0000-000000000006',
		'Yusuf',
		'Khan',
		'yusufkhan@gmail.com',
		'$2b$12$FbIBLZdssSHRDHFBhxU2buZVW06PvkUahWaj3s8aIrSaxJSCIcXZq',
		'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=256&h=256&fit=crop&q=80',
		now() - interval '25 days',
		now() - interval '25 days'
	);

-- ---------------------------------------------------------------------
-- POSTS (12) — likeCount/commentCount set to 0 for now, recalculated below
-- ---------------------------------------------------------------------
INSERT INTO "post" (
	id,
	"userId",
	content,
	image,
	visibility,
	"likeCount",
	"commentCount",
	"createdAt",
	"updatedAt"
) VALUES
	(
		'b0000000-0000-0000-0000-000000000001',
		'a0000000-0000-0000-0000-000000000001',
		'Just set up my dev environment, ready to ship!',
		'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
		'PUBLIC',
		0,
		0,
		now() - interval '20 days',
		now() - interval '20 days'
	),
	(
		'b0000000-0000-0000-0000-000000000002',
		'a0000000-0000-0000-0000-000000000002',
		'Beautiful sunset from the office rooftop today.',
		'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869',
		'PUBLIC',
		0,
		0,
		now() - interval '19 days',
		now() - interval '19 days'
	),
	(
		'b0000000-0000-0000-0000-000000000003',
		'a0000000-0000-0000-0000-000000000003',
		'Working on a new Prisma schema, loving the DX.',
		'https://images.unsplash.com/photo-1555066931-4365d14bab8c',
		'PUBLIC',
		0,
		0,
		now() - interval '18 days',
		now() - interval '18 days'
	),
	(
		'b0000000-0000-0000-0000-000000000004',
		'a0000000-0000-0000-0000-000000000004',
		'Private thoughts on my current project plan.',
		NULL,
		'PRIVATE',
		0,
		0,
		now() - interval '17 days',
		now() - interval '17 days'
	),
	(
		'b0000000-0000-0000-0000-000000000005',
		'a0000000-0000-0000-0000-000000000005',
		'Coffee + code = the perfect Monday morning.',
		'https://images.unsplash.com/photo-1509042239860-f550ce710b93',
		'PUBLIC',
		0,
		0,
		now() - interval '16 days',
		now() - interval '16 days'
	),
	(
		'b0000000-0000-0000-0000-000000000006',
		'a0000000-0000-0000-0000-000000000006',
		'Finally fixed that annoying race condition bug.',
		NULL,
		'PUBLIC',
		0,
		0,
		now() - interval '15 days',
		now() - interval '15 days'
	),
	(
		'b0000000-0000-0000-0000-000000000007',
		'a0000000-0000-0000-0000-000000000001',
		'Anyone have recommendations for a good ORM?',
		NULL,
		'PUBLIC',
		0,
		0,
		now() - interval '14 days',
		now() - interval '14 days'
	),
	(
		'b0000000-0000-0000-0000-000000000008',
		'a0000000-0000-0000-0000-000000000002',
		'Shipped v2.0 of our internal tool today 🎉',
		'https://images.unsplash.com/photo-1522071820081-009f0129c71c',
		'PUBLIC',
		0,
		0,
		now() - interval '13 days',
		now() - interval '13 days'
	),
	(
		'b0000000-0000-0000-0000-000000000009',
		'a0000000-0000-0000-0000-000000000003',
		'Weekend hike photos coming soon.',
		'https://images.unsplash.com/photo-1580927752452-89d86da3fa0a',
		'PUBLIC',
		0,
		0,
		now() - interval '12 days',
		now() - interval '12 days'
	),
	(
		'b0000000-0000-0000-0000-000000000010',
		'a0000000-0000-0000-0000-000000000004',
		'A private note to self about refactoring plans.',
		NULL,
		'PRIVATE',
		0,
		0,
		now() - interval '11 days',
		now() - interval '11 days'
	),
	(
		'b0000000-0000-0000-0000-000000000011',
		'a0000000-0000-0000-0000-000000000005',
		'Excited to start contributing to open source!',
		'https://images.unsplash.com/photo-1556075798-4825dfaaf498',
		'PUBLIC',
		0,
		0,
		now() - interval '10 days',
		now() - interval '10 days'
	),
	(
		'b0000000-0000-0000-0000-000000000012',
		'a0000000-0000-0000-0000-000000000006',
		'Reminder: code review meeting moved to 3 PM.',
		'https://images.unsplash.com/photo-1600880292203-757bb62b4baf',
		'PUBLIC',
		0,
		0,
		now() - interval '9 days',
		now() - interval '9 days'
	);

-- ---------------------------------------------------------------------
-- COMMENTS (top-level + a few threaded replies)
-- ---------------------------------------------------------------------
INSERT INTO "comment" (
	id,
	"postId",
	"userId",
	"parentId",
	content,
	image,
	"likeCount",
	"createdAt",
	"updatedAt"
) VALUES
	(
		'c0000000-0000-0000-0000-000000000001',
		'b0000000-0000-0000-0000-000000000001',
		'a0000000-0000-0000-0000-000000000002',
		NULL,
		'Nice, what stack are you using?',
		NULL,
		0,
		now() - interval '19 days',
		now() - interval '19 days'
	),
	(
		'c0000000-0000-0000-0000-000000000002',
		'b0000000-0000-0000-0000-000000000001',
		'a0000000-0000-0000-0000-000000000001',
		'c0000000-0000-0000-0000-000000000001',
		'Next.js + Prisma + Postgres!',
		NULL,
		0,
		now() - interval '19 days',
		now() - interval '19 days'
	),
	(
		'c0000000-0000-0000-0000-000000000003',
		'b0000000-0000-0000-0000-000000000002',
		'a0000000-0000-0000-0000-000000000003',
		NULL,
		'Gorgeous view!',
		NULL,
		0,
		now() - interval '18 days',
		now() - interval '18 days'
	),
	(
		'c0000000-0000-0000-0000-000000000004',
		'b0000000-0000-0000-0000-000000000003',
		'a0000000-0000-0000-0000-000000000004',
		NULL,
		'Prisma is great, do you use the new client generator?',
		NULL,
		0,
		now() - interval '17 days',
		now() - interval '17 days'
	),
	(
		'c0000000-0000-0000-0000-000000000005',
		'b0000000-0000-0000-0000-000000000003',
		'a0000000-0000-0000-0000-000000000003',
		'c0000000-0000-0000-0000-000000000004',
		'Yes, it''s a big DX improvement.',
		NULL,
		0,
		now() - interval '17 days',
		now() - interval '17 days'
	),
	(
		'c0000000-0000-0000-0000-000000000006',
		'b0000000-0000-0000-0000-000000000005',
		'a0000000-0000-0000-0000-000000000006',
		NULL,
		'Same energy here ☕',
		NULL,
		0,
		now() - interval '15 days',
		now() - interval '15 days'
	),
	(
		'c0000000-0000-0000-0000-000000000007',
		'b0000000-0000-0000-0000-000000000006',
		'a0000000-0000-0000-0000-000000000001',
		NULL,
		'Race conditions are the worst, congrats!',
		NULL,
		0,
		now() - interval '14 days',
		now() - interval '14 days'
	),
	(
		'c0000000-0000-0000-0000-000000000008',
		'b0000000-0000-0000-0000-000000000006',
		'a0000000-0000-0000-0000-000000000005',
		NULL,
		'What was the root cause?',
		NULL,
		0,
		now() - interval '14 days',
		now() - interval '14 days'
	),
	(
		'c0000000-0000-0000-0000-000000000009',
		'b0000000-0000-0000-0000-000000000006',
		'a0000000-0000-0000-0000-000000000006',
		'c0000000-0000-0000-0000-000000000008',
		'Two async writes without a lock, classic mistake.',
		NULL,
		0,
		now() - interval '14 days',
		now() - interval '14 days'
	),
	(
		'c0000000-0000-0000-0000-000000000010',
		'b0000000-0000-0000-0000-000000000007',
		'a0000000-0000-0000-0000-000000000003',
		NULL,
		'Prisma or Drizzle, both are solid.',
		NULL,
		0,
		now() - interval '13 days',
		now() - interval '13 days'
	),
	(
		'c0000000-0000-0000-0000-000000000011',
		'b0000000-0000-0000-0000-000000000007',
		'a0000000-0000-0000-0000-000000000004',
		NULL,
		'I''d go with Prisma for the tooling.',
		NULL,
		0,
		now() - interval '13 days',
		now() - interval '13 days'
	),
	(
		'c0000000-0000-0000-0000-000000000012',
		'b0000000-0000-0000-0000-000000000008',
		'a0000000-0000-0000-0000-000000000006',
		NULL,
		'Congrats on the release!',
		NULL,
		0,
		now() - interval '12 days',
		now() - interval '12 days'
	),
	(
		'c0000000-0000-0000-0000-000000000013',
		'b0000000-0000-0000-0000-000000000009',
		'a0000000-0000-0000-0000-000000000002',
		NULL,
		'Can''t wait to see them!',
		NULL,
		0,
		now() - interval '11 days',
		now() - interval '11 days'
	),
	(
		'c0000000-0000-0000-0000-000000000014',
		'b0000000-0000-0000-0000-000000000011',
		'a0000000-0000-0000-0000-000000000001',
		NULL,
		'That''s awesome, which project?',
		NULL,
		0,
		now() - interval '9 days',
		now() - interval '9 days'
	),
	(
		'c0000000-0000-0000-0000-000000000015',
		'b0000000-0000-0000-0000-000000000011',
		'a0000000-0000-0000-0000-000000000005',
		'c0000000-0000-0000-0000-000000000014',
		'Starting with a small docs fix on Prisma itself.',
		NULL,
		0,
		now() - interval '9 days',
		now() - interval '9 days'
	),
	(
		'c0000000-0000-0000-0000-000000000016',
		'b0000000-0000-0000-0000-000000000012',
		'a0000000-0000-0000-0000-000000000002',
		NULL,
		'Got it, thanks for the update.',
		NULL,
		0,
		now() - interval '8 days',
		now() - interval '8 days'
	);

-- ---------------------------------------------------------------------
-- POST LIKES (composite PK: userId + postId, one reaction per user/post)
-- ---------------------------------------------------------------------
INSERT INTO "post_like" (
	"userId",
	"postId",
	type,
	"createdAt"
) VALUES
	(
		'a0000000-0000-0000-0000-000000000002',
		'b0000000-0000-0000-0000-000000000001',
		'LIKE',
		now() - interval '19 days'
	),
	(
		'a0000000-0000-0000-0000-000000000003',
		'b0000000-0000-0000-0000-000000000001',
		'LOVE',
		now() - interval '19 days'
	),
	(
		'a0000000-0000-0000-0000-000000000004',
		'b0000000-0000-0000-0000-000000000001',
		'LIKE',
		now() - interval '18 days'
	),
	(
		'a0000000-0000-0000-0000-000000000001',
		'b0000000-0000-0000-0000-000000000002',
		'WOW',
		now() - interval '18 days'
	),
	(
		'a0000000-0000-0000-0000-000000000005',
		'b0000000-0000-0000-0000-000000000002',
		'LOVE',
		now() - interval '18 days'
	),
	(
		'a0000000-0000-0000-0000-000000000001',
		'b0000000-0000-0000-0000-000000000003',
		'LIKE',
		now() - interval '17 days'
	),
	(
		'a0000000-0000-0000-0000-000000000006',
		'b0000000-0000-0000-0000-000000000003',
		'LIKE',
		now() - interval '17 days'
	),
	(
		'a0000000-0000-0000-0000-000000000003',
		'b0000000-0000-0000-0000-000000000005',
		'HAHA',
		now() - interval '15 days'
	),
	(
		'a0000000-0000-0000-0000-000000000002',
		'b0000000-0000-0000-0000-000000000005',
		'LIKE',
		now() - interval '15 days'
	),
	(
		'a0000000-0000-0000-0000-000000000005',
		'b0000000-0000-0000-0000-000000000006',
		'LOVE',
		now() - interval '14 days'
	),
	(
		'a0000000-0000-0000-0000-000000000004',
		'b0000000-0000-0000-0000-000000000006',
		'LIKE',
		now() - interval '14 days'
	),
	(
		'a0000000-0000-0000-0000-000000000001',
		'b0000000-0000-0000-0000-000000000006',
		'LIKE',
		now() - interval '13 days'
	),
	(
		'a0000000-0000-0000-0000-000000000006',
		'b0000000-0000-0000-0000-000000000008',
		'LIKE',
		now() - interval '12 days'
	),
	(
		'a0000000-0000-0000-0000-000000000003',
		'b0000000-0000-0000-0000-000000000008',
		'LOVE',
		now() - interval '12 days'
	),
	(
		'a0000000-0000-0000-0000-000000000002',
		'b0000000-0000-0000-0000-000000000009',
		'LIKE',
		now() - interval '11 days'
	),
	(
		'a0000000-0000-0000-0000-000000000004',
		'b0000000-0000-0000-0000-000000000011',
		'LIKE',
		now() - interval '9 days'
	),
	(
		'a0000000-0000-0000-0000-000000000006',
		'b0000000-0000-0000-0000-000000000011',
		'LOVE',
		now() - interval '9 days'
	),
	(
		'a0000000-0000-0000-0000-000000000001',
		'b0000000-0000-0000-0000-000000000012',
		'SAD',
		now() - interval '8 days'
	);

-- ---------------------------------------------------------------------
-- COMMENT LIKES (composite PK: userId + commentId)
-- ---------------------------------------------------------------------
INSERT INTO "comment_like" (
	"userId",
	"commentId",
	type,
	"createdAt"
) VALUES
	(
		'a0000000-0000-0000-0000-000000000003',
		'c0000000-0000-0000-0000-000000000001',
		'LIKE',
		now() - interval '19 days'
	),
	(
		'a0000000-0000-0000-0000-000000000004',
		'c0000000-0000-0000-0000-000000000002',
		'LOVE',
		now() - interval '19 days'
	),
	(
		'a0000000-0000-0000-0000-000000000001',
		'c0000000-0000-0000-0000-000000000003',
		'LIKE',
		now() - interval '18 days'
	),
	(
		'a0000000-0000-0000-0000-000000000002',
		'c0000000-0000-0000-0000-000000000005',
		'LIKE',
		now() - interval '17 days'
	),
	(
		'a0000000-0000-0000-0000-000000000005',
		'c0000000-0000-0000-0000-000000000007',
		'HAHA',
		now() - interval '14 days'
	),
	(
		'a0000000-0000-0000-0000-000000000003',
		'c0000000-0000-0000-0000-000000000009',
		'LIKE',
		now() - interval '14 days'
	),
	(
		'a0000000-0000-0000-0000-000000000006',
		'c0000000-0000-0000-0000-000000000011',
		'LIKE',
		now() - interval '13 days'
	),
	(
		'a0000000-0000-0000-0000-000000000002',
		'c0000000-0000-0000-0000-000000000015',
		'LOVE',
		now() - interval '9 days'
	);

-- ---------------------------------------------------------------------
-- Recalculate denormalized counters so they match actual rows
-- ---------------------------------------------------------------------
UPDATE "post" p
SET
	"likeCount" = COALESCE(
		(SELECT COUNT(*) FROM "post_like" pl WHERE pl."postId" = p.id),
		0
	),
	"commentCount" = COALESCE(
		(SELECT COUNT(*) FROM "comment" c WHERE c."postId" = p.id),
		0
	);

UPDATE "comment" c
SET
	"likeCount" = COALESCE(
		(SELECT COUNT(*) FROM "comment_like" cl WHERE cl."commentId" = c.id),
		0
	);

COMMIT;

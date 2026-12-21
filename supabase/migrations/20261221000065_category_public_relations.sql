-- تخصص جديد: علاقات عامة. القيمة الجديدة في الـ enum ماينفعش تتستخدم في نفس الـ transaction، فالبيانات في migration 066.
ALTER TYPE app.job_category ADD VALUE IF NOT EXISTS 'public_relations';

-- كل شركة تنزّل تدريبها بنفسها (تاريخ البداية والمدة بتاعتها) من غير ما تنضم لدفعة: التدريب المفتوح شغّال.
UPDATE app.platform_settings SET value = 'true'::jsonb WHERE key = 'open_internships_enabled';

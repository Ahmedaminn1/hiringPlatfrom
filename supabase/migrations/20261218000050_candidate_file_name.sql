-- اسم الملف اللي المرشح رفعه (للسيرة الذاتية)، عشان يشوفه في ملفه بدل كلمة "مرفوعة". اختياري: الملفات القديمة من غير اسم.
ALTER TABLE app.candidate_files ADD COLUMN IF NOT EXISTS file_name text CHECK (file_name IS NULL OR length(file_name) BETWEEN 1 AND 120);

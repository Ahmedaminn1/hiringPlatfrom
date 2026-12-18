-- الصورة الشخصية للمرشح: صورة واحدة بيرفعها بنفسه وبيشوفها هو. الصورة في الـ bucket الخاص، والـ API بيقدّمها.
-- بتتخزّن في نفس جدول ملفات المرشح (candidate_files) بنوع جديد، فالمسح والاستبدال بيمشوا على نفس طابور المسح (migration 031)
-- والسياسات هي هي (المرشح صاحب الملف). مفيش شركة بتشوفها دلوقتي: ده قرار منفصل.
ALTER TABLE app.candidate_files DROP CONSTRAINT IF EXISTS candidate_files_kind_check;
ALTER TABLE app.candidate_files
  ADD CONSTRAINT candidate_files_kind_check CHECK (kind IN ('cv', 'voice_intro', 'supporting_document', 'profile_photo'));

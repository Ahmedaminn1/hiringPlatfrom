-- سؤال على عرض لازم يكون من نفس شركة العرض: مرجع تاني فيه company_id (زي باقي الجداول التابعة لشركة).
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'app.offer_letters'::regclass AND conname = 'offer_letters_id_company_key') THEN
    ALTER TABLE app.offer_letters ADD CONSTRAINT offer_letters_id_company_key UNIQUE (id, company_id);
  END IF;
END $$;
ALTER TABLE app.offer_questions
  ADD CONSTRAINT offer_questions_offer_company_fkey FOREIGN KEY (offer_id, company_id)
  REFERENCES app.offer_letters(id, company_id) ON DELETE CASCADE;

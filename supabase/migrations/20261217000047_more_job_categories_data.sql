-- أسماء التخصصات الجديدة وترتيبها (بعد الـ 12 الأصليين)، و«غير ذلك» في مسميات كل تخصص، وحد تنبيهات الوظايف.
INSERT INTO app.category_settings(category, track, name_ar, sort_order) VALUES
  ('software_development','office','برمجة وتطوير',13),
  ('it_support','office','دعم فني وشبكات',14),
  ('data_analytics','office','تحليل بيانات',15),
  ('engineering','office','هندسة',16),
  ('construction_architecture','office','مقاولات وعمارة',17),
  ('manufacturing','office','تصنيع وإنتاج',18),
  ('quality','office','جودة',19),
  ('logistics','office','لوجستيات وسلاسل إمداد',20),
  ('purchasing','office','مشتريات',21),
  ('drivers_delivery','office','سواقين ودليفري',22),
  ('technicians','office','فنيين وصيانة',23),
  ('healthcare','office','طب وتمريض',24),
  ('pharmacy','office','صيدلة',25),
  ('education','office','تعليم وتدريس',26),
  ('translation','office','ترجمة ولغات',27),
  ('legal','office','قانون وشؤون قانونية',28),
  ('finance_banking','office','بنوك وتمويل',29),
  ('real_estate','office','عقارات',30),
  ('hospitality_tourism','office','سياحة وفنادق',31),
  ('restaurants','office','مطاعم وكافيهات',32),
  ('retail','office','تجزئة ومحلات',33),
  ('security','office','أمن وحراسة',34),
  ('project_management','office','إدارة مشروعات',35),
  ('beauty_fitness','office','تجميل ولياقة',36);

INSERT INTO app.job_titles(category, name_ar, is_other, sort_order) VALUES
  ('software_development','غير ذلك', true, 99),
  ('it_support','غير ذلك', true, 99),
  ('data_analytics','غير ذلك', true, 99),
  ('engineering','غير ذلك', true, 99),
  ('construction_architecture','غير ذلك', true, 99),
  ('manufacturing','غير ذلك', true, 99),
  ('quality','غير ذلك', true, 99),
  ('logistics','غير ذلك', true, 99),
  ('purchasing','غير ذلك', true, 99),
  ('drivers_delivery','غير ذلك', true, 99),
  ('technicians','غير ذلك', true, 99),
  ('healthcare','غير ذلك', true, 99),
  ('pharmacy','غير ذلك', true, 99),
  ('education','غير ذلك', true, 99),
  ('translation','غير ذلك', true, 99),
  ('legal','غير ذلك', true, 99),
  ('finance_banking','غير ذلك', true, 99),
  ('real_estate','غير ذلك', true, 99),
  ('hospitality_tourism','غير ذلك', true, 99),
  ('restaurants','غير ذلك', true, 99),
  ('retail','غير ذلك', true, 99),
  ('security','غير ذلك', true, 99),
  ('project_management','غير ذلك', true, 99),
  ('beauty_fitness','غير ذلك', true, 99);

CREATE OR REPLACE FUNCTION app.my_job_alert_prefs_set(p_categories text[]) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE cid uuid := app.current_candidate();
BEGIN
  IF cid IS NULL THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF cardinality(p_categories) > 40 OR EXISTS (
       SELECT 1 FROM unnest(p_categories) x WHERE x NOT IN (SELECT category::text FROM app.category_settings)) THEN
    RAISE EXCEPTION 'invalid_categories';
  END IF;
  INSERT INTO app.job_alert_prefs(candidate_id, categories) VALUES (cid, coalesce(p_categories, '{}'))
  ON CONFLICT (candidate_id) DO UPDATE SET categories = EXCLUDED.categories;
  RETURN app.my_job_alert_prefs();
END $$;

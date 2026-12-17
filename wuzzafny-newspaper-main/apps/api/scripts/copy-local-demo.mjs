import pg from 'pg';
const { Client } = pg;
const source = new Client({connectionString:'postgresql://postgres:local-only@127.0.0.1:54317/hiring'});
const target = new Client({connectionString:'postgresql://postgres:local-only@127.0.0.1:54318/hiring'});
await source.connect(); await target.connect();
try {
  for (const db of [source,target]) { const marker=await db.query("SELECT env FROM app.environment_marker"); if (marker.rows.length!==1 || marker.rows[0].env!=='local') throw new Error('Refusing non-local database'); }
  const companyId='ee000000-0000-0000-0000-000000000001';
  const company=await source.query("SELECT name FROM app.companies WHERE id=$1 AND name LIKE '%تجريبية%'",[companyId]);
  if (!company.rowCount) throw new Error('Synthetic company not found');
  const columns=['id','slug','category','title','description','city','area','employment_type','workplace','work_days','start_time','end_time','shift','weekly_hours','schedule_is_must','salary_min','salary_max','salary_basis','salary_structure','show_salary','confidential','track','shortlist_size','response_sla_days','status','published_at','expires_at','created_by','experience_min_months','experience_max_months','match_threshold','salary_at_interview'];
  const rows=await source.query(`SELECT ${columns.join(', ')} FROM app.jobs WHERE company_id=$1 AND slug LIKE 'demo-%' AND title LIKE '%تجريبي%' AND status='published' ORDER BY published_at DESC`,[companyId]);
  await target.query('BEGIN');
  const c=await target.query("INSERT INTO app.companies(id,name,status,verification,industry) VALUES ($1,$2,'active','verified',$3) ON CONFLICT (id) DO NOTHING RETURNING id",[companyId,company.rows[0].name,'تجريبي']);
  if(c.rowCount) await target.query("UPDATE app.company_subscriptions SET plan_code='growth',status='trial',trial_ends_at=now()+interval '365 days',current_period_end=now()+interval '365 days' WHERE company_id=$1",[companyId]);
  let added=0;
  for(const row of rows.rows){const names=['company_id',...columns];const vals=[companyId,...columns.map(x=>row[x])];const out=await target.query(`INSERT INTO app.jobs (${names.join(',')}) VALUES (${names.map((_,i)=>'$'+(i+1)).join(',')}) ON CONFLICT DO NOTHING`,vals);added+=out.rowCount;}
  await target.query('COMMIT'); console.log(`Synthetic jobs found=${rows.rowCount}, added=${added}`);
} catch(e){await target.query('ROLLBACK').catch(()=>{}); console.error(e.message);process.exitCode=1;} finally{await source.end();await target.end();}

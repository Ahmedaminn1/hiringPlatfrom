'use client';

import { useActionState, useRef, useState } from 'react';
import { SentLetter } from './sent-letter';
import styles from '../../employer/login/letter-login.module.css';
import joinStyles from './join-letter.module.css';
import { keepFields } from '../../../lib/keep-fields';
import { joinAction, type JoinState } from './actions';

export function JoinForm() {
  const [state, action, pending] = useActionState<JoinState, FormData>(joinAction, {});
  const letter = useRef({ sender: '', message: '' });
  const [cleared, setCleared] = useState(false);
  if (state.sent)
    return (
      <><SentLetter sender={letter.current.sender} message={letter.current.message} /><div className={joinStyles.reply} role="status">
        <p>السادة الكرام،</p>
        <p>تحية طيبة وبعد،</p>
        <p className={joinStyles.replyBody}>وصلنا طلبكم. سنتواصل معكم على رقم الهاتف الذي أدخلتموه.</p>
        <p className={joinStyles.signoff}>وتفضلوا بقبول التحية،<br />فريق وظفني</p>
      </div></>
    );
  return (
    <><h1>سجّل شركتك</h1>
    <p>أدخل بياناتك وسنتواصل معك لتجهيز حساب الشركة.</p>
    <p className={styles.salutation}>السادة فريق وظفني، تحية طيبة وبعد،</p>
    <form action={action} onReset={() => { setCleared(true); letter.current = { sender: "", message: "" }; }} onSubmit={(event) => { setCleared(false); const data = new FormData(event.currentTarget); letter.current = { sender: String(data.get('contact_name') ?? ''), message: String(data.get('need') ?? '') }; keepFields(action)(event); }} className={`form ${styles.form}`} noValidate>
      <div className={joinStyles.field}>
      <label htmlFor="company_name">اسم الشركة:</label>
      <input id="company_name" name="company_name" type="text" maxLength={200} required />
      </div>
      <div className={joinStyles.field}>
      <label htmlFor="contact_name">الاسم:</label>
      <input id="contact_name" name="contact_name" type="text" maxLength={120} required autoComplete="name" />
      </div>
      <div className={joinStyles.field}>
      <label htmlFor="phone">رقم الهاتف:</label>
      <input id="phone" name="phone" type="tel" dir="ltr" required autoComplete="tel-national" />
      </div>
      <div className={joinStyles.field}>
      <label htmlFor="email">البريد الإلكتروني (اختياري):</label>
      <input id="email" name="email" type="email" dir="ltr" autoComplete="email" />
      </div>
      <div className={joinStyles.message}><label htmlFor="need">ما احتياجاتكم للتوظيف؟</label><textarea id="need" name="need" rows={4} maxLength={2000} required /></div>
      {state.error && !cleared ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className={styles.formActions}><button className="button" type="submit" disabled={pending}>
        {pending ? 'جارٍ الإرسال…' : 'إرسال الطلب'}
      </button><button className={`button secondary ${styles.clearButton}`} type="reset" disabled={pending}>مسح الحقول</button></div>
    </form><div className={joinStyles.signoff}>وتفضلوا بقبول التحية،</div></>
  );
}

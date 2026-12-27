// The CV page (/cv): someone with no account leaves a CV, and the platform's team finds it in the admin.
import { expect, test, type Page } from '@playwright/test';
import { statSync } from 'node:fs';
import { holdPixel, pixelEvents } from './pixel-events';

test.skip(Boolean(process.env.E2E_BASE_URL), 'uses the stand-in API');

const pdf = (name = 'cv.pdf', bytes = 40_000) => ({
  name,
  mimeType: 'application/pdf',
  buffer: Buffer.alloc(bytes, '%PDF-1.4 synthetic '),
});
// The two browser projects run side by side on one stand-in API, which also remembers a first try: each one uses its own people.
const RUN = [...String(Date.now()).slice(-6)].map((d) => 'ابتجحدرسصع'[Number(d)]).join('');
const mine = (text: string) => `${text} ${test.info().project.name === 'desktop' ? 'سطح' : 'موبايل'} ${RUN}`;
const number = (tail: string) => `0100${test.info().project.name === 'desktop' ? '1' : '2'}00${tail}`;

const form = (page: Page) => page.getByRole('form', { name: 'قدم في دقيقتين' });
const send = (page: Page) => page.getByRole('button', { name: 'ابعت الـ CV' });
const filled = (page: Page) => page.locator('.cvp-progress > span').last();

async function fill(page: Page, name: string, phone: string) {
  await page.getByLabel('الاسم بالكامل').fill(name);
  await page.getByLabel('الموبايل / واتساب').fill(phone);
  await page.getByLabel('الإيميل').fill('mona@example.test');
  await page.getByLabel('المجال اللي عايز تشتغل فيه').selectOption({ label: 'مبيعات' });
  await page.getByLabel('المحافظة').selectOption({ label: 'الجيزة' });
  await page.getByLabel(/^أوافق إن وظفني/).check();
}

async function asAdmin(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('الإيميل').fill(test.info().project.name === 'desktop' ? 'admin2@example.test' : 'admin@example.test');
  await page.getByLabel('الباسورد').fill('Passw0rd!');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL(/\/admin$/);
}

test('LC1 the page is one press away: the menu at every width, the home page and the footer', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main').getByRole('link', { name: /سيب الـ CV عندنا/ })).toHaveAttribute('href', '/cv');
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'سيب الـ CV عندنا' })).toHaveAttribute('href', '/cv');
  const link = page.getByRole('navigation', { name: /^(التنقل|أقسام الموقع)$/ }).getByRole('link', { name: 'سيب الـ CV', exact: true });
  await expect(link).toBeInViewport({ ratio: 1 });
  await link.click();
  await expect(page).toHaveURL(/\/cv$/);
  await expect(link).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('سيب الـ CV عندنا');
  await expect(form(page)).toBeVisible();
});

test('LC2 with nothing filled in, every missing field says what it needs and nothing is sent', async ({ page }) => {
  await page.goto('/cv');
  let sent = 0;
  page.on('request', (r) => r.method() === 'POST' && sent++);
  await expect(filled(page)).toHaveText('٠٪ مكتمل');
  await send(page).click();
  await expect(form(page).locator('.cvp-problem')).toHaveText([
    'ارفع الـ CV، أو ضيف لينك بداله.',
    'اكتب اسمك.',
    'اكتب رقم موبايلك.',
    'اكتب إيميلك.',
    'اختار المجال.',
    'اختار المحافظة.',
    'محتاجين موافقتك عشان نحتفظ بالـ CV.',
  ]);
  await expect(page.locator('#cv-file')).toBeFocused();
  // The next press goes to the first one still missing.
  await page.locator('#cv-file').setInputFiles(pdf());
  await send(page).click();
  await expect(page.getByLabel('الاسم بالكامل')).toBeFocused();
  expect(sent).toBe(0);
});

test('LC3 a file that cannot be taken is named at once, and can be taken off again', async ({ page }) => {
  await page.goto('/cv');
  const file = page.locator('#cv-file');
  const drop = page.locator('.cvp-drop');
  await send(page).click();
  await file.setInputFiles({ name: 'cv.zip', mimeType: 'application/zip', buffer: Buffer.from('PK') });
  await expect(page.locator('#file-problem')).toHaveText('الملف لازم يكون PDF أو Word أو صورة (JPG أو PNG).');
  await file.setInputFiles(pdf('كبير.pdf', 5 * 1024 * 1024 + 1));
  await expect(page.locator('#file-problem')).toHaveText('الملف أكبر من ٥ ميجا. صغره، أو ابعت لينك بداله.');
  await file.setInputFiles(pdf('منى.pdf'));
  await expect(page.locator('#file-problem')).toHaveCount(0);
  await expect(drop).toContainText('منى.pdf');
  await expect(filled(page)).toHaveText('١٤٪ مكتمل');
  await page.getByRole('button', { name: 'شيل الملف' }).click();
  await expect(drop).not.toContainText('منى.pdf');
  await expect(filled(page)).toHaveText('٠٪ مكتمل');
});

test('LC4 a CV goes from the page to the admin: found, downloaded, marked and deleted', async ({ page }) => {
  test.slow(); // the largest file the page takes, sent and downloaded
  const name = mine('منى');
  const bytes = 5 * 1024 * 1024;
  await holdPixel(page);
  await page.goto('/cv');
  await page.locator('#cv-file').setInputFiles(pdf('منى.pdf', bytes));
  await fill(page, name, number('0611'));
  await page.getByLabel('الخبرة (اختياري)').selectOption({ label: 'لحد سنتين' });
  await page.getByLabel('المرتب المتوقع في الشهر (اختياري)').fill('٩٬٠٠٠');
  await page.getByLabel('في حاجة تحب نعرفها؟ (اختياري)').fill('متاحة من أول الشهر');
  await expect(filled(page)).toHaveText('جاهز للإرسال');
  await send(page).click();
  const done = page.locator('.cvp-done');
  await expect(done.getByRole('heading')).toHaveText('وصلنا الـ CV يا منى');
  await expect(done).toContainText(number('0611'));
  await expect(done).toBeFocused();
  await expect.poll(() => pixelEvents(page)).toEqual(['PageView', 'Lead']);

  await asAdmin(page);
  await page.goto('/admin/cvs');
  await page.getByLabel('الاسم أو الموبايل أو الإيميل').fill(name);
  await page.getByRole('button', { name: 'دور', exact: true }).click();
  await expect(page).toHaveURL(/\?q=/);
  const row = page.locator('.cvs-lead');
  await expect(row).toHaveCount(1);
  for (const said of [name, 'جديد', 'مبيعات', 'الجيزة', 'لحد سنتين', '٩٬٠٠٠ جنيه', 'متاحة من أول الشهر'])
    await expect(row).toContainText(said);
  const e164 = `+2${number('0611')}`;
  await expect(row.getByRole('link', { name: e164 })).toHaveAttribute('href', `tel:${e164}`);
  await expect(row.getByRole('link', { name: 'واتساب' })).toHaveAttribute('href', `https://wa.me/${e164.slice(1)}`);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    row.getByRole('button', { name: `نزل الـ CV بتاع ${name}` }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(`${name} - CV.pdf`);
  expect(statSync(await download.path()).size).toBe(bytes);

  // The stages open under one button; an interview takes its time, read and shown as Cairo time.
  await row.getByText('اتكلمنا معاه', { exact: true }).click();
  await row.getByLabel('اتعمل بواسطة').first().fill('أحمد');
  await row.getByLabel('معاد انترفيو اتحدد (بتوقيت القاهرة)').fill('2027-07-05T14:30');
  await row.getByRole('button', { name: 'حدد المعاد' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'الحالة اتغيرت.' })).toBeVisible();
  await expect(row.locator('h2')).toContainText('معاد انترفيو');
  await expect(row.locator('.cvs-interview time')).toContainText('٢:٣٠ م');
  await expect(row.getByRole('link', { name: 'أكد المعاد على واتساب' })).toBeVisible();

  await row.getByText('غيّر المرحلة').click();
  await row.getByLabel('مرحلة تانية').fill('مستني ورقه');
  await row.getByRole('button', { name: 'احفظ المرحلة' }).click();
  await expect(row.locator('h2')).toContainText('مستني ورقه');

  await row.getByText('ضيف ملاحظة').click();
  await row.getByLabel('ملاحظة للإدارة بس').fill('هيبعت الورق الأحد');
  await row.getByRole('button', { name: 'احفظ الملاحظة' }).click();
  await expect(page.getByText('الملاحظة اتحفظت.')).toBeVisible();
  await expect(row.locator('.cvs-note')).toHaveText('هيبعت الورق الأحد');
  await expect(row.locator('h2')).toContainText('مستني ورقه');

  await row.getByText('غيّر المرحلة').click();
  await row.getByRole('button', { name: 'مناسب', exact: true }).click();
  await expect(row.locator('h2')).toContainText('مناسب');
  // The last step says what, who and when; the earlier ones are folded under it.
  await expect(row.locator('.cvs-history > p')).toContainText('مناسب');
  await expect(row.locator('.cvs-history > p')).toContainText('بواسطة أحمد');
  await row.getByText('اللي قبل كده (٣)').click();
  await expect(row.locator('.cvs-history li')).toHaveCount(3);

  await row.getByText('امسح بياناته').click();
  await row.getByLabel(/^متأكد؟/).check();
  await row.getByRole('button', { name: 'امسح', exact: true }).click();
  await expect(page.getByText('بياناته وملفه اتمسحوا.')).toBeVisible();
  await expect(row).toHaveCount(0);
  await expect(page.getByText('مفيش حد بالمواصفات دي. جرب تشيل فلتر.')).toBeVisible();
});

test('LC5 a link stands in for the file, written the way people write it', async ({ page }) => {
  await page.goto('/cv');
  await fill(page, mine('عبد الرحمن'), number('0622'));
  await page.getByText('ضيف لينك LinkedIn أو أعمالك بداله').click();
  const link = page.getByLabel('لينك LinkedIn أو أعمالك', { exact: true });
  await link.fill('my page');
  await send(page).click();
  await expect(page.locator('#file-problem')).toHaveText('اللينك مش مظبوط. انسخه من فوق في المتصفح.');
  await link.fill('linkedin.com/in/abdelrahman-test');
  await send(page).click();
  await expect(page.locator('.cvp-done')).toBeVisible();

  await asAdmin(page);
  await page.goto(`/admin/cvs?q=${encodeURIComponent(mine('عبد الرحمن'))}`);
  const row = page.locator('.cvs-lead');
  await expect(row.getByRole('link', { name: 'افتح اللينك' })).toHaveAttribute('href', 'https://linkedin.com/in/abdelrahman-test');
  await expect(row.getByRole('button', { name: /نزل الـ CV/ })).toHaveCount(0);
});

test('LC6 a refusal is said in words and what was filled in stays, ready to send again', async ({ page }) => {
  await page.goto('/cv');
  await page.locator('#cv-file').setInputFiles(pdf());
  await fill(page, 'منى', number('7777'));
  const phone = page.getByLabel('الموبايل / واتساب');
  const refusal = form(page).getByRole('alert');
  await send(page).click();
  await expect(refusal).toHaveText('اتبعت كتير من الرقم ده أو من نفس النت. جرب من نت تاني، أو بعد شوية.');
  await phone.fill(number('5030'));
  await send(page).click();
  await expect(refusal).toHaveText('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.');
  await phone.fill(number('4220'));
  await send(page).click();
  await expect(page.locator('#file-problem')).toHaveText('الملف لازم يكون PDF أو Word أو صورة (JPG أو PNG).');
  await expect(page.getByLabel('الإيميل')).toHaveValue('mona@example.test');
  await phone.fill(number('0633'));
  await expect(page.locator('#file-problem')).toHaveCount(0);
  await send(page).click();
  await expect(page.locator('.cvp-done')).toBeVisible();
});

test('LC7 the form works before the page has finished loading its script', async ({ browser, baseURL }) => {
  const { viewport } = test.info().project.use;
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport, locale: 'ar-EG' });
  const page = await context.newPage();
  await page.goto('/cv');
  await page.locator('#cv-file').setInputFiles(pdf());
  await fill(page, 'منى', number('0644'));
  await page.getByLabel('المجال اللي عايز تشتغل فيه').selectOption({ label: 'تخصص تاني' });
  await page.getByLabel('اكتب تخصصك').fill('مصمم ديكور');
  await send(page).click();
  await expect(page.locator('.cvp-done').getByRole('heading')).toHaveText('وصلنا الـ CV يا منى');
  await context.close();
});

test('LC8 the admin narrows the list, turns its pages and cannot delete by one press', async ({ page }) => {
  await asAdmin(page);
  await expect(page.getByRole('main').getByRole('link', { name: /CV جديد/ })).toHaveAttribute('href', '/admin/cvs?status=new');
  await page.goto('/admin/cvs');
  const rows = page.locator('.cvs-lead');
  await expect(rows.filter({ hasText: 'سلمى التجريبية' })).toBeVisible();
  await page.getByRole('link', { name: 'اعرض الأقدم' }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('نهى الأقدم');
  await page.getByRole('link', { name: 'ارجع للأحدث' }).click();
  await expect(page).toHaveURL(/\/admin\/cvs$/);
  // What an older page says once the last CV on it is deleted.
  await page.goto('/admin/cvs?q=zzz&cursor=zzz');
  await expect(page.getByText('مفيش أقدم من كده.')).toBeVisible();
  await page.goto('/admin/cvs');

  await page.getByLabel('المجال').selectOption({ label: 'تخصص تاني' });
  await page.getByLabel('المحافظة').selectOption({ label: 'أسوان' });
  await page.getByRole('button', { name: 'دور', exact: true }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('عمر التجريبي');
  await expect(page.getByLabel('المحافظة')).toHaveValue('أسوان');
  await rows.getByText('امسح بياناته').click();
  await rows.getByRole('button', { name: 'امسح', exact: true }).click();
  await expect(rows).toHaveCount(1);
  await page.getByRole('link', { name: 'شيل الفلاتر' }).click();
  await expect(rows.filter({ hasText: 'سلمى التجريبية' })).toBeVisible();
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(client);
});

test('LC9 the list is for the admin only', async ({ page }) => {
  await page.goto('/admin/cvs');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('LC10 the limit for one network counts the visitor, and the form stays filled for another network', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'cf-connecting-ip': '203.0.113.40' });
  await page.goto('/cv');
  await page.locator('#cv-file').setInputFiles(pdf());
  await fill(page, 'منى', number('0655'));
  await send(page).click();
  await expect(form(page).getByRole('alert')).toHaveText('اتبعت كتير من الرقم ده أو من نفس النت. جرب من نت تاني، أو بعد شوية.');
  await page.setExtraHTTPHeaders({ 'cf-connecting-ip': '203.0.113.41' });
  await send(page).click();
  await expect(page.locator('.cvp-done')).toBeVisible();
});

test('LC11 a field that is not in the list is asked for in words, and the team reads them', async ({ page }) => {
  const name = mine('هدى');
  await page.goto('/cv');
  const words = page.getByLabel('اكتب تخصصك');
  await page.locator('#cv-file').setInputFiles(pdf());
  await fill(page, name, number('0655'));
  await expect(words).toBeHidden();
  await page.getByLabel('المجال اللي عايز تشتغل فيه').selectOption({ label: 'تخصص تاني' });
  await expect(words).toBeVisible();
  await expect(filled(page)).not.toHaveText('جاهز للإرسال');
  await send(page).click();
  await expect(page.getByText('اكتب تخصصك.')).toBeVisible();
  await expect(words).toBeFocused();
  // The longest it can be, with nowhere to break: the team's card has to hold it.
  const long = `مصمم ديكور ${'x'.repeat(69)}`;
  await words.fill(long);
  await expect(filled(page)).toHaveText('جاهز للإرسال');
  await send(page).click();
  await expect(page.locator('.cvp-done')).toBeVisible();

  await asAdmin(page);
  await page.goto(`/admin/cvs?q=${encodeURIComponent(name)}`);
  await expect(page.locator('.cvs-lead')).toContainText(long);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('LC12 before the script has loaded, a field left unwritten is still said', async ({ browser, baseURL }) => {
  const { viewport } = test.info().project.use;
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport, locale: 'ar-EG' });
  const page = await context.newPage();
  await page.goto('/cv');
  await page.locator('#cv-file').setInputFiles(pdf());
  await fill(page, 'منى', number('0666'));
  await page.getByLabel('المجال اللي عايز تشتغل فيه').selectOption({ label: 'تخصص تاني' });
  await send(page).click();
  await expect(page.getByText('اكتب تخصصك.')).toBeVisible();
  await context.close();
});

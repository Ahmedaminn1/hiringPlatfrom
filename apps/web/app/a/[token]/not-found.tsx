export const metadata = { title: 'اللينك مش شغال — وظفني', robots: { index: false, follow: false } };

// The same page for a token that is malformed, unknown or expired (rule K1): it never says which.
export default function LinkNotFound() {
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <h1 className="font-headline text-headline-lg text-light-on-surface">اللينك ده انتهى أو مش صحيح</h1>
      <p>لو عندك رد على الغياب عن المقابلة، كلّم الشركة اللي بعتتلك الرسالة.</p>
    </main>
  );
}

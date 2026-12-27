import type { MetadataRoute } from 'next';

/** What a phone shows when the site is added to its home screen. iPhones take app/apple-icon.png instead. */
export default function manifest(): MetadataRoute.Manifest {
  const sizes = [192, 512];
  return {
    name: 'وظفني',
    short_name: 'وظفني',
    start_url: '/',
    display: 'browser',
    lang: 'ar',
    dir: 'rtl',
    background_color: '#ffffff',
    theme_color: '#002b24',
    icons: sizes.flatMap((n) =>
      (['any', 'maskable'] as const).map((purpose) => ({
        src: `/wuzzafny-app-${n}.png`,
        sizes: `${n}x${n}`,
        type: 'image/png',
        purpose,
      })),
    ),
  };
}

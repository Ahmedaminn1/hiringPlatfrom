/** Every event the site sends to the Meta Pixel. The ones marked false are not in Meta's standard list. */
export const PIXEL_EVENTS = {
  Search: true,
  SubmitApplication: true,
  Lead: true,
  CompleteRegistration: true,
  CvUploaded: false,
  JobPosted: false,
} as const;

export type PixelEvent = keyof typeof PIXEL_EVENTS;

export const PIXEL_COOKIE = 'wz_pixel';

import { call } from './candidate';

export interface PhotoState {
  has_photo: boolean;
}
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const getMyPhoto = (token: string) => call<PhotoState>('/v1/me/photo', { token });
export const uploadMyPhoto = (form: FormData, token: string) => call<PhotoState>('/v1/me/photo', { method: 'POST', token, form });
export const deleteMyPhoto = (token: string) => call<unknown>('/v1/me/photo', { method: 'DELETE', token });

// ─── Users API Functions ──────────────────────────────────────────────────────

import { apiClient } from '../axios';
import type { ApiSuccessResponse, User } from '@/types';

export interface UpdateProfilePayload {
  fullName?: string;
  avatarUrl?: string | null;
  languagePreference?: 'en' | 'hi';
  timezone?: string;
}

export const getProfileApi = async (): Promise<User> => {
  const { data } = await apiClient.get<ApiSuccessResponse<{ user: User }>>('/users/me');
  return data.data.user;
};

export const updateProfileApi = async (payload: UpdateProfilePayload): Promise<User> => {
  const { data } = await apiClient.patch<ApiSuccessResponse<{ user: User }>>(
    '/users/me',
    payload,
  );
  return data.data.user;
};

export const deleteAccountApi = async (): Promise<void> => {
  await apiClient.delete('/users/me');
};

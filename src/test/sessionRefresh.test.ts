import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { hiringClient } from '../lib/apiClient';
import { authStorage } from '../lib/authStorage';

const fail = (config: InternalAxiosRequestConfig, status: number) =>
  Promise.reject(
    new AxiosError('failed', undefined, config, null, {
      status,
      statusText: '',
      data: {},
      headers: {},
      config,
    })
  );

describe('token refresh', () => {
  const onUnauthorized = vi.fn();

  beforeEach(() => {
    authStorage.setAccessToken('expired');
    authStorage.setRefreshToken('refresh');
    hiringClient.defaults.adapter = (config) => fail(config, 401);
    window.addEventListener('hireflow:unauthorized', onUnauthorized);
  });

  afterEach(() => {
    window.removeEventListener('hireflow:unauthorized', onUnauthorized);
    vi.restoreAllMocks();
    onUnauthorized.mockReset();
  });

  it('keeps the session when the refresh call times out', async () => {
    vi.spyOn(axios, 'post').mockRejectedValue(new AxiosError('timeout', 'ECONNABORTED'));
    await expect(hiringClient.get('/x')).rejects.toBeTruthy();
    expect(authStorage.getRefreshToken()).toBe('refresh');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('ends the session when the server rejects the refresh token', async () => {
    vi.spyOn(axios, 'post').mockImplementation(() =>
      fail({} as InternalAxiosRequestConfig, 401)
    );
    await expect(hiringClient.get('/x')).rejects.toBeTruthy();
    expect(authStorage.getRefreshToken()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});

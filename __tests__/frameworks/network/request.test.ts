import { HttpResponse, http } from 'msw';

import { request } from '../../../bin/frameworks/network/request';

import { mockServer } from '../../mocks';

describe('429 rate limiting', () => {
  test('It should retry on 429 and eventually succeed', async () => {
    let calls = 0;
    mockServer.use(
      http.get('https://api.figma.com/v1/files/ratelimit-test', () => {
        calls += 1;
        if (calls < 3)
          return HttpResponse.json(
            { err: 'Rate limit exceeded' },
            { status: 429, headers: { 'Retry-After': '0' } },
          );
        return HttpResponse.json({ ok: true }, { status: 200 });
      }),
    );

    const result = await request('/v1/files/ratelimit-test', 'token');
    expect(result).toEqual({ ok: true });
    expect(calls).toBe(3);
  });

  test('It should reject with a helpful message after exhausting retries', async () => {
    mockServer.use(
      http.get('https://api.figma.com/v1/files/ratelimit-test', () =>
        HttpResponse.json(
          { err: 'Rate limit exceeded' },
          {
            status: 429,
            headers: {
              'Retry-After': '0',
              'X-Figma-Upgrade-Link': 'https://www.figma.com/pricing',
            },
          },
        ),
      ),
    );

    await expect(request('/v1/files/ratelimit-test', 'token')).rejects.toThrow(
      /status code 429/,
    );
  });
});

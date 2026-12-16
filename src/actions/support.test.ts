import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TSupportFormData } from '@/libs/validations/support';
import { sendSupportEmail } from './support';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));

vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));

vi.mock('next-intl/server', () => ({
  getTranslations: async () => (key: string) => `translated ${key}`,
}));

vi.mock('@/libs/Logger', () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() },
}));

const validForm: TSupportFormData = {
  category: 'Bug Report',
  email: 'user@example.com',
  subject: 'Cannot save a word',
  message: 'The save button does nothing when I click it.',
};

describe('sendSupportEmail', () => {
  beforeEach(() => {
    vi.stubEnv('RESEND_API_KEY', 'test-key');
    sendMock.mockReset();
  });

  it('returns the message id when the mail service accepts the email', async () => {
    sendMock.mockResolvedValue({ data: { id: 'email-1' }, error: null });

    await expect(sendSupportEmail(validForm)).resolves.toEqual({ messageId: 'email-1' });
  });

  it('throws a translated error when the mail service rejects the email', async () => {
    sendMock.mockResolvedValue({
      data: null,
      error: { name: 'validation_error', message: 'The domain is not verified', statusCode: 403 },
    });

    await expect(sendSupportEmail(validForm)).rejects.toThrow('translated sendSupportEmail');
  });

  it('throws when the mail service cannot be reached', async () => {
    sendMock.mockRejectedValue(new Error('network down'));

    await expect(sendSupportEmail(validForm)).rejects.toThrow('network down');
  });
});

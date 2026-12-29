import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flagAdminGrading, getAdminGradingState, regradeAdminGrading } from './admin-grading';

const revalidatePath = vi.hoisted(() => vi.fn());
const requireAdmin = vi.hoisted(() => vi.fn());
const adminGrading = vi.hoisted(() => ({ get: vi.fn(), flag: vi.fn(), regrade: vi.fn() }));

vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('./auth', () => ({ requireAdmin }));
vi.mock('./utils', () => ({
  toActionError: vi.fn(async (_error: unknown, key: string) => new Error(key)),
  translateError: vi.fn(async (key: string) => key),
}));
vi.mock('@/utils/server-api', () => ({ adminApi: { grading: adminGrading } }));

const STATE = {
  trainerId: 'trainer-1',
  submittedAt: '2026-12-29T10:00:00.000Z',
  gradingStatus: 'graded',
  flaggedAt: null,
  flagReason: null,
  flaggedByUserId: null,
  adminRegradedAt: null,
};

describe('admin grading actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdmin.mockResolvedValue(undefined);
  });

  it('reads the grading state for an admin', async () => {
    adminGrading.get.mockResolvedValue(STATE);

    await expect(getAdminGradingState('user-1', 'trainer-1')).resolves.toEqual(STATE);
    expect(requireAdmin).toHaveBeenCalled();
    expect(adminGrading.get).toHaveBeenCalledWith('user-1', 'trainer-1');
  });

  it('sends the trimmed reason when flagging, then refreshes the page', async () => {
    adminGrading.flag.mockResolvedValue({ ...STATE, flaggedAt: '2026-12-29T11:00:00.000Z', flagReason: 'wrong key' });

    await flagAdminGrading('user-1', 'trainer-1', '  wrong key  ');
    expect(adminGrading.flag).toHaveBeenCalledWith('user-1', 'trainer-1', 'wrong key');
    expect(revalidatePath).toHaveBeenCalledWith('/admin/grading');
  });

  it('does not call the API when the reason is blank', async () => {
    await expect(flagAdminGrading('user-1', 'trainer-1', '   ')).rejects.toThrow('adminInvalidInput');
    expect(adminGrading.flag).not.toHaveBeenCalled();
  });

  it('regrades the submit and refreshes the page', async () => {
    adminGrading.regrade.mockResolvedValue(STATE);

    await regradeAdminGrading('user-1', 'trainer-1');
    expect(adminGrading.regrade).toHaveBeenCalledWith('user-1', 'trainer-1');
    expect(revalidatePath).toHaveBeenCalledWith('/admin/grading');
  });
});

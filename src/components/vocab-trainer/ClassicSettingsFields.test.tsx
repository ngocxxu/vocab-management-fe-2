// @vitest-environment jsdom
import { EFillInBlankDirection } from '@/enum/classic-settings';
import { EQuestionType } from '@/enum/vocab-trainer';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ClassicSettingsFields from './ClassicSettingsFields';

// The slider is not what this test checks; a plain stand-in keeps jsdom away from the layout library.
vi.mock('@/shared/ui/slider', () => ({ Slider: () => null }));

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (namespace: string) => (key: string, values?: Record<string, number>) => {
    const text = [...namespace.split('.'), ...key.split('.')].reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages) as string;
    return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values?.[name] ?? `{${name}}`));
  };
  return { useTranslations: translate };
});

function Harness({ questionType, initialDirection }: Readonly<{ questionType: EQuestionType; initialDirection: EFillInBlankDirection }>) {
  const form = useForm({ defaultValues: { questionType, setCountTime: 900, classicDirection: initialDirection } });

  return (
    <FormProvider {...form}>
      <ClassicSettingsFields />
    </FormProvider>
  );
}

describe('classicSettingsFields direction picker', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the three directions for a fill-in-the-blank trainer, with the saved one pressed', () => {
    render(<Harness questionType={EQuestionType.FILL_IN_THE_BLANK} initialDirection={EFillInBlankDirection.SOURCE_TO_TARGET} />);

    expect(screen.getByRole('radiogroup', { name: 'Direction' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: /Source to target/ }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radio', { name: /Target to source/ }).getAttribute('aria-checked')).toBe('false');
    expect(screen.getByRole('radio', { name: /Mixed/ }).getAttribute('aria-checked')).toBe('false');
  });

  it('moves the pressed state when another direction is clicked', () => {
    render(<Harness questionType={EQuestionType.FILL_IN_THE_BLANK} initialDirection={EFillInBlankDirection.SOURCE_TO_TARGET} />);

    fireEvent.click(screen.getByRole('radio', { name: /Mixed/ }));

    expect(screen.getByRole('radio', { name: /Mixed/ }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radio', { name: /Source to target/ }).getAttribute('aria-checked')).toBe('false');
  });

  it('hides the picker for translation audio, which does not use the direction', () => {
    render(<Harness questionType={EQuestionType.TRANSLATION_AUDIO} initialDirection={EFillInBlankDirection.MIXED} />);

    expect(screen.queryByRole('radiogroup', { name: 'Direction' })).toBeNull();
  });

  it('shows the same picker for every other Classic question type', () => {
    render(<Harness questionType={EQuestionType.MULTIPLE_CHOICE} initialDirection={EFillInBlankDirection.MIXED} />);

    expect(screen.getByRole('radiogroup', { name: 'Direction' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: /Mixed/ }).getAttribute('aria-checked')).toBe('true');
  });
});

'use client';

import { DocumentText, Download } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import * as XLSXStyle from 'xlsx-js-style';
import { Button } from '@/shared/ui/button';

const COLUMNS = [
  'textSource',
  'textTarget',
  'subjects',
  'wordType',
  'grammar',
  'explanationSource',
  'explanationTarget',
  'exampleSource',
  'exampleTarget',
  'synonyms',
  'antonyms',
  'relatedWords',
];

const REQUIRED_COL_INDICES = new Set([0, 1, 2]); // textSource, textTarget, subjects

const SAMPLE_ROWS = [
  ['hello', 'xin chào', 'Greetings', 'noun', '', '', '', '', '', 'hi; hey', 'goodbye', 'greet'],
  [
    'good morning',
    'chào buổi sáng',
    'Greetings; Daily phrases',
    'noun',
    '',
    '',
    '',
    'Good morning!',
    'Chào buổi sáng!',
    'morning greeting',
    'good evening',
    '',
  ],
];

const DownloadTemplateButton: React.FC = () => {
  const t = useTranslations('vocabList.export');

  const handleDownload = () => {
    const wb = XLSXStyle.utils.book_new();
    const ws = XLSXStyle.utils.aoa_to_sheet([COLUMNS, ...SAMPLE_ROWS]);

    COLUMNS.forEach((_, colIdx) => {
      const cellRef = XLSXStyle.utils.encode_cell({ r: 0, c: colIdx });
      if (ws[cellRef]) {
        ws[cellRef].s = REQUIRED_COL_INDICES.has(colIdx)
          ? { font: { bold: true, color: { rgb: 'FF0000' } } }
          : { font: { bold: true } };
      }
    });

    XLSXStyle.utils.book_append_sheet(wb, ws, 'Vocab Template');
    XLSXStyle.writeFile(wb, 'vocab-import-template.xlsx');
  };

  return (
    <Button variant="outline" onClick={handleDownload} className="bg-card/80 backdrop-blur-sm max-md:h-11 max-md:w-11 max-md:min-w-0 max-md:px-0">
      <Download size={16} weight="BoldDuotone" className="mr-2 max-md:hidden" />
      {/* Phone: a document icon, so it is not the same glyph as Export (download). */}
      <DocumentText size={18} weight="BoldDuotone" className="hidden max-md:block" />
      <span className="max-md:hidden">{t('sampleTemplate')}</span>
      <span className="max-md:sr-only md:hidden">{t('templateShort')}</span>
    </Button>
  );
};

export default DownloadTemplateButton;

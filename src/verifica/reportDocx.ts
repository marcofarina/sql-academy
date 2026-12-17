/**
 * Scrive il file .docx dai blocchi di `report.ts` con la libreria `docx`. La
 * pagina di ricorrezione importa questo modulo solo quando il docente chiede
 * il primo documento, così la libreria resta fuori dalle altre pagine e dalla
 * cache del sito senza rete.
 */
import {
  BorderStyle, Document, HeadingLevel, HeightRule, Packer, Paragraph, Table, TableCell,
  TableRow, TextRun, WidthType, type ParagraphChild,
} from 'docx';
import type { Block, Run, Tone } from './report.ts';

const FONT = 'Arial';
const MONO = 'Courier New';
/** Verde e rosso con contrasto almeno 5:1 sul bianco; il grigio per le note. */
const COLOR: Record<Tone, string> = { ok: '1A7F37', ko: 'B42318', muted: '5F6B7A' };
const BORDER = { style: BorderStyle.SINGLE, size: 6, color: '8A94A3' };

function runs(items: readonly Run[]): ParagraphChild[] {
  return items.map(r => new TextRun({
    text: r.text, bold: r.bold, italics: r.italic, color: r.tone ? COLOR[r.tone] : undefined, font: r.mono ? MONO : FONT,
  }));
}

/** Una query su più righe: ogni riga è un pezzo di testo seguito da un a capo, nel carattere monospaziato. */
function code(text: string, tone: Tone | undefined, keepNext: boolean): Paragraph {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  return new Paragraph({
    keepNext, keepLines: true,
    spacing: { before: 60, after: 120 },
    indent: { left: 240 },
    border: { left: { style: BorderStyle.SINGLE, size: 12, space: 8, color: tone ? COLOR[tone] : 'C3CAD3' } },
    children: lines.map((line, i) => new TextRun({ text: line, font: MONO, size: 19, color: tone ? COLOR[tone] : undefined, break: i > 0 ? 1 : undefined })),
  });
}

function fields(labels: readonly string[]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER, insideHorizontal: BORDER, insideVertical: BORDER },
    rows: labels.map((label, i) => new TableRow({
      cantSplit: true,
      height: { value: i === 0 ? 700 : 2400, rule: HeightRule.ATLEAST },
      children: [
        new TableCell({ width: { size: 20, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, font: FONT })] })] }),
        new TableCell({ width: { size: 80, type: WidthType.PERCENTAGE }, children: [new Paragraph({})] }),
      ],
    })),
  });
}

/** Trasforma i blocchi in paragrafi; nei gruppi ogni paragrafo resta con il successivo. */
function render(blocks: readonly Block[], keepTogether: boolean, newPage = false): (Paragraph | Table)[] {
  return blocks.flatMap((block, i) => {
    const keepNext = keepTogether && i < blocks.length - 1;
    switch (block.kind) {
      case 'title': return [new Paragraph({ heading: HeadingLevel.TITLE, pageBreakBefore: newPage, children: [new TextRun({ text: block.text, font: FONT })] })];
      case 'heading': return [new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, children: [new TextRun({ text: block.text, font: FONT })] })];
      case 'subheading': return [new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, keepLines: true, children: [new TextRun({ text: block.text, font: FONT })] })];
      case 'text': return [new Paragraph({ keepNext, keepLines: true, children: runs(block.runs) })];
      case 'code': return [code(block.text, block.tone, keepNext)];
      case 'fields': return [fields(block.labels)];
      case 'group': return render(block.blocks, true);
    }
  });
}

/** Crea il documento: uno studente per pagina, nell’ordine dato. */
export async function reportBlob(students: readonly Block[][], title: string): Promise<Blob> {
  // Il titolo di ogni studente dopo il primo comincia una pagina nuova.
  const children = students.flatMap((blocks, i) => render(blocks, false, i > 0));
  const doc = new Document({
    title,
    creator: 'SQL Academy',
    styles: {
      default: {
        document: { run: { font: FONT, size: 22 }, paragraph: { spacing: { after: 100, line: 276 } } },
        title: { run: { font: FONT, size: 36, bold: true, color: '1F2733' }, paragraph: { spacing: { after: 200 } } },
        heading1: { run: { font: FONT, size: 28, bold: true, color: '1F2733' }, paragraph: { spacing: { before: 360, after: 120 } } },
        heading2: { run: { font: FONT, size: 24, bold: true, color: '1F2733' }, paragraph: { spacing: { before: 320, after: 80 } } },
      },
    },
    sections: [{
      properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      children,
    }],
  });
  return Packer.toBlob(doc);
}

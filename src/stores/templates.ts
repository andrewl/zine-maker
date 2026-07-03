import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { ZineTemplate, ZineFormat, PageSize } from '@/types';

export const useTemplatesStore = defineStore('templates', () => {
  const templates = ref<ZineTemplate[]>([
    {
      id: 'quarter-fold-din-a4',
      name: 'Quarter Fold Zine (DIN A4)',
      format: 'quarter-fold',
      pageSize: 'a4',
      orientation: 'landscape',
      pageCount: 8,
      description: 'Classic 8-page zine made from a single DIN A4-size sheet',
      foldInstructions: 'Fold in half hamburger-style, then in half again. Unfold once, cut the center slit, then fold into a booklet.',
      printLayout: {
        // DIN A4 landscape 297x210mm / 11.69x8.27in at 72 DPI
        sheetWidth: 842,
        sheetHeight: 595,
        pagePositions: [
          // Top row (upside down, R→L: 2,3,4,5): pages 5, 4, 3, 2
          { pageNumber: 5, x: 0,       y: 0,        width: 842/4, height: 595/2, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 4, x: 842/4,  y: 0,        width: 842/4, height: 595/2, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 3, x: 842/2,  y: 0,        width: 842/4, height: 595/2, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 2, x: 842*3/4,y: 0,        width: 842/4, height: 595/2, rotation: 180, isFlipped: false, side: 'front' },
          // Bottom row (right side up, R→L: 1,8,7,6): pages 6, 7, 8 (back cover), 1 (front cover)
          { pageNumber: 6, x: 0,       y: 595/2,   width: 842/4, height: 595/2, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 7, x: 842/4,  y: 595/2,   width: 842/4, height: 595/2, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 8, x: 842/2,  y: 595/2,   width: 842/4, height: 595/2, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 1, x: 842*3/4,y: 595/2,   width: 842/4, height: 595/2, rotation: 0, isFlipped: false, side: 'front' }
        ]
      },
      pageCanvas: { width: 842/4, height: 595/2 }
    },
    {
      id: 'half-fold-din-a4',
      name: 'Half Fold Zine (DIN A4)',
      format: 'half-fold',
      pageSize: 'a4',
      orientation: 'landscape',
      pageCount: 4,
      description: 'Simple 4-page zine made from a single DIN A4-size sheet folded in half',
      foldInstructions: 'Print double-sided, flipping on the long edge. Fold the sheet in half.',
      printLayout: {
        // Generates an image with Front (pages 4,1) and Back (pages 2,3) for double-sided printing
        sheetWidth: 842, // 297mm at 72 DPI
        sheetHeight: 595, // 210mm at 72 DPI
        pagePositions: [
          // Front side of sheet
          { pageNumber: 4, x: 0,    y: 0,     width: 842/2, height: 595, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 1, x: 842/2,  y: 0,     width: 842/2, height: 595, rotation: 0, isFlipped: false, side: 'front' },
          // Back side of sheet
          { pageNumber: 2, x: 0,    y: 0,     width: 842/2, height: 595, rotation: 0, isFlipped: false, side: 'back' },
          { pageNumber: 3, x: 842/2,  y: 0,     width: 842/2, height: 595, rotation: 0, isFlipped: false, side: 'back' },
        ]
      }
    },
    {
      id: 'accordion-16-din-a4',
      name: 'Accordion 16 Snake (DIN A4)',
      format: 'accordion',
      pageSize: 'a4',
      orientation: 'landscape',
      pageCount: 16,
      description: '16-page one-sheet accordion (single-sided) with three horizontal cuts from DIN A4-sized paper.',
      foldInstructions: 'Print single-sided. Cut along the three horizontal lines, then accordion fold following the snake order.',
      printLayout: {
        sheetWidth: 595,
        sheetHeight: 842,
        pagePositions: [
          // 4x4 grid, portrait tiles width/4×height/4. Rows: 4 3 2 1 / 5 6 7 8 / 12 11 10 9 / 13 14 15 16
          // Row 1 (y=0)
          { pageNumber: 4,  x:   0, y:   0, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 3,  x: 595/4, y:   0, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 2,  x: 595/2, y:   0, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 1,  x: 595/4*3, y:   0, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          // Row 2 (y=842/4)
          { pageNumber: 5,  x:   0, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 6,  x: 595/4, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 7,  x: 595/2, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 8,  x: 595/4*3, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          // Row 3 (y=842/2)
          { pageNumber: 12, x:   0, y: 842/2, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 11, x: 595/4, y: 842/2, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 10, x: 595/2, y: 842/2, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 9,  x: 595/4*3, y: 842/2, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          // Row 4 (y=842/4*3)
          { pageNumber: 13, x:   0, y: 842/4*3, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 14, x: 595/4, y: 842/4*3, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 15, x: 595/2, y: 842/4*3, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 16, x: 595/4*3, y: 842/4*3, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' }
        ]
      },
      pageCanvas: { width: 595/4, height: 842/4 }
    },
    {
      id: 'accordion-16-din-a4-alt',
      name: 'Accordion 16 Window (DIN A4)',
      format: 'accordion',
      pageSize: 'a4',
      orientation: 'landscape',
      pageCount: 16,
      description: '16-page one-sheet accordion (single-sided) from DIN A4-sized paper with fold-corrected layout. Pages 1–16 map to the actual physical reading order after cutting and accordion folding.',
      foldInstructions: 'Print single-sided. Cut along the three horizontal lines, then accordion fold. This layout accounts for strip interleaving—strips 2 and 3 swap their right halves during folding.',
      printLayout: {
        sheetWidth: 595,
        sheetHeight: 842,
        pagePositions: [
          // 4x4 grid, portrait tiles width/4×height/4. Fold-corrected page assignments.
          // Row 1 (y=0, rotated 180)
          { pageNumber: 4,  x:   0, y:   0, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 3,  x: 595/4, y:   0, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 2,  x: 595/2, y:   0, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 1,  x: 595/4*3, y:   0, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          // Row 2 (y=842/4)
          { pageNumber: 5,  x:   0, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 6,  x: 595/4, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 15, x: 595/2, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 16, x: 459, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          // Row 3 (y=842/2, rotated 180)
          { pageNumber: 8,  x:   0, y: 842/2, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 7,  x: 595/4, y: 842/2, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 14, x: 595/2, y: 842/2, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          { pageNumber: 13, x: 595/4*3, y: 842/2, width: 595/4, height: 842/4, rotation: 180, isFlipped: false, side: 'front' },
          // Row 4 (y=842/4*3)
          { pageNumber: 9,  x:   0, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 10, x: 595/4, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 11, x: 595/2, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' },
          { pageNumber: 12, x: 595/4*3, y: 842/4, width: 595/4, height: 842/4, rotation: 0, isFlipped: false, side: 'front' }
        ]
      },
      pageCanvas: { width: 595/4, height: 842/4 }
    }
  ]);

  const selectedTemplate = ref<ZineTemplate | null>(null);

  function getTemplate(id: string): ZineTemplate | undefined {
    return templates.value.find(t => t.id === id);
  }

  function selectTemplate(template: ZineTemplate) {
    selectedTemplate.value = template;
  }

  function getTemplatesByFormat(format: ZineFormat): ZineTemplate[] {
    return templates.value.filter(t => t.format === format);
  }

  function getTemplatesByPageSize(pageSize: PageSize): ZineTemplate[] {
    return templates.value.filter(t => t.pageSize === pageSize);
  }

  return {
    templates,
    selectedTemplate,
    getTemplate,
    selectTemplate,
    getTemplatesByFormat,
    getTemplatesByPageSize
  };
});

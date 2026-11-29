import type { Outline, Region } from '@/types/coloring';

export type CbnCategory = 'Animals' | 'Birds' | 'Fruits' | 'Vehicles' | 'Flowers';

export type CbnRegion = Region & { n: number; label?: { x: number; y: number } };

export type CbnPage = {
  id: string;
  title: string;
  category: CbnCategory;
  viewBox: string;
  stroke?: string;
  strokeWidth?: number;
  regions: CbnRegion[];
  outlines?: Outline[];
};

const INK = '#2D3436';

export const CBN_PALETTE: { n: number; hex: string; name: string }[] = [
  { n: 1, hex: '#FF5252', name: 'Red' },
  { n: 2, hex: '#FF9F43', name: 'Orange' },
  { n: 3, hex: '#FFD93D', name: 'Yellow' },
  { n: 4, hex: '#26DE81', name: 'Green' },
  { n: 5, hex: '#4A69FB', name: 'Blue' },
  { n: 6, hex: '#A55EEA', name: 'Purple' },
];

export const CBN_PAGES: CbnPage[] = [
  {
    id: 'cbn-cat',
    title: 'Happy Cat',
    category: 'Animals',
    viewBox: '0 0 200 200',
    stroke: INK,
    strokeWidth: 3,
    regions: [
      { shape: 'circle', id: 'head', cx: 100, cy: 95, r: 52, n: 1, label: { x: 100, y: 95 } },
      { shape: 'path', id: 'earL', d: 'M55 55 L72 28 L90 60 Z', n: 2, label: { x: 72, y: 48 } },
      { shape: 'path', id: 'earR', d: 'M145 55 L128 28 L110 60 Z', n: 2, label: { x: 128, y: 48 } },
      { shape: 'circle', id: 'eyeL', cx: 82, cy: 88, r: 9, n: 3, label: { x: 82, y: 88 } },
      { shape: 'circle', id: 'eyeR', cx: 118, cy: 88, r: 9, n: 3, label: { x: 118, y: 88 } },
      { shape: 'ellipse', id: 'nose', cx: 100, cy: 108, rx: 7, ry: 5, n: 4, label: { x: 100, y: 108 } },
      { shape: 'ellipse', id: 'body', cx: 100, cy: 160, rx: 34, ry: 26, n: 1, label: { x: 100, y: 160 } },
    ],
    outlines: [
      { d: 'M93 118 Q100 128 107 118' },
      { d: 'M50 95 h18 M132 95 h18' },
    ],
  },
  {
    id: 'cbn-bird',
    title: 'Little Bird',
    category: 'Birds',
    viewBox: '0 0 200 200',
    stroke: INK,
    strokeWidth: 3,
    regions: [
      { shape: 'ellipse', id: 'body', cx: 100, cy: 120, rx: 46, ry: 34, n: 1, label: { x: 100, y: 120 } },
      { shape: 'circle', id: 'head', cx: 100, cy: 72, r: 26, n: 2, label: { x: 90, y: 62 } },
      { shape: 'path', id: 'wing', d: 'M70 118 Q100 96 132 118 Q100 138 70 118 Z', n: 3, label: { x: 101, y: 116 } },
      { shape: 'path', id: 'beak', d: 'M92 78 L100 92 L108 78 Z', n: 4, label: { x: 100, y: 82 } },
      { shape: 'path', id: 'tail', d: 'M146 126 L174 110 L174 142 Z', n: 5, label: { x: 160, y: 126 } },
      { shape: 'circle', id: 'eye', cx: 108, cy: 66, r: 7, n: 6, label: { x: 108, y: 66 } },
    ],
    outlines: [{ d: 'M95 60 q5 -6 10 0' }],
  },
  {
    id: 'cbn-apple',
    title: 'Red Apple',
    category: 'Fruits',
    viewBox: '0 0 200 200',
    stroke: INK,
    strokeWidth: 3,
    regions: [
      { shape: 'circle', id: 'body', cx: 100, cy: 118, r: 58, n: 1, label: { x: 100, y: 118 } },
      { shape: 'ellipse', id: 'leaf', cx: 118, cy: 46, rx: 22, ry: 12, n: 2, label: { x: 118, y: 46 } },
      { shape: 'rect', id: 'stem', x: 96, y: 44, width: 8, height: 22, rx: 3, n: 3, label: { x: 100, y: 55 } },
      { shape: 'circle', id: 'shine', cx: 78, cy: 96, r: 12, n: 4, label: { x: 78, y: 96 } },
    ],
    outlines: [{ d: 'M100 66 v16' }],
  },
  {
    id: 'cbn-car',
    title: 'Blue Car',
    category: 'Vehicles',
    viewBox: '0 0 200 200',
    stroke: INK,
    strokeWidth: 3,
    regions: [
      { shape: 'rect', id: 'body', x: 30, y: 100, width: 140, height: 46, rx: 12, n: 1, label: { x: 100, y: 123 } },
      { shape: 'path', id: 'roof', d: 'M55 100 L75 68 H125 L145 100 Z', n: 2, label: { x: 100, y: 84 } },
      { shape: 'circle', id: 'wheelL', cx: 62, cy: 148, r: 16, n: 3, label: { x: 62, y: 148 } },
      { shape: 'circle', id: 'wheelR', cx: 138, cy: 148, r: 16, n: 3, label: { x: 138, y: 148 } },
      { shape: 'rect', id: 'window', x: 78, y: 74, width: 44, height: 20, rx: 4, n: 4, label: { x: 100, y: 84 } },
      { shape: 'circle', id: 'light', cx: 160, cy: 112, r: 6, n: 5, label: { x: 160, y: 112 } },
    ],
    outlines: [{ d: 'M30 123 h140' }],
  },
  {
    id: 'cbn-flower',
    title: 'Sunny Flower',
    category: 'Flowers',
    viewBox: '0 0 200 200',
    stroke: INK,
    strokeWidth: 3,
    regions: [
      { shape: 'ellipse', id: 'petal1', cx: 100, cy: 46, rx: 16, ry: 22, n: 1, label: { x: 100, y: 46 } },
      { shape: 'ellipse', id: 'petal2', cx: 138, cy: 70, rx: 16, ry: 22, n: 1, label: { x: 138, y: 70 } },
      { shape: 'ellipse', id: 'petal3', cx: 138, cy: 110, rx: 16, ry: 22, n: 1, label: { x: 138, y: 110 } },
      { shape: 'ellipse', id: 'petal4', cx: 100, cy: 134, rx: 16, ry: 22, n: 1, label: { x: 100, y: 134 } },
      { shape: 'ellipse', id: 'petal5', cx: 62, cy: 110, rx: 16, ry: 22, n: 1, label: { x: 62, y: 110 } },
      { shape: 'ellipse', id: 'petal6', cx: 62, cy: 70, rx: 16, ry: 22, n: 1, label: { x: 62, y: 70 } },
      { shape: 'circle', id: 'center', cx: 100, cy: 90, r: 20, n: 2, label: { x: 100, y: 90 } },
      { shape: 'rect', id: 'stem', x: 96, y: 140, width: 8, height: 46, rx: 4, n: 3, label: { x: 100, y: 163 } },
      { shape: 'ellipse', id: 'leafL', cx: 78, cy: 168, rx: 18, ry: 10, n: 4, label: { x: 78, y: 168 } },
      { shape: 'ellipse', id: 'leafR', cx: 122, cy: 156, rx: 18, ry: 10, n: 4, label: { x: 122, y: 156 } },
    ],
    outlines: [{ d: 'M100 90 h12 M100 90 v12' }],
  },
];

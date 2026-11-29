import { Circle, Ellipse, G, Path, Rect, Svg, Text as SvgText } from 'react-native-svg';
import { View } from 'react-native';

import type { CbnPage, CbnRegion } from '@/data/colorByNumberPages';

const UNFILLED = '#FFFFFF';

function regionCenter(r: CbnRegion): { x: number; y: number } {
  if (r.label) return r.label;
  switch (r.shape) {
    case 'circle':
      return { x: r.cx, y: r.cy };
    case 'ellipse':
      return { x: r.cx, y: r.cy };
    case 'rect':
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    default:
      return { x: 100, y: 100 };
  }
}

export function ColorByNumberCanvas({
  page,
  fills,
  onRegionPress,
  interactive = true,
}: {
  page: CbnPage;
  fills: Record<string, string>;
  onRegionPress?: (region: CbnRegion) => void;
  interactive?: boolean;
}) {
  const stroke = page.stroke ?? '#2D3436';
  const strokeWidth = page.strokeWidth ?? 3;

  return (
    <View style={{ width: '100%', height: '100%' }}>
      <Svg viewBox={page.viewBox} style={{ width: '100%', height: '100%' }}>
        {page.regions.map((region) => {
          const fill = fills[region.id] ?? UNFILLED;
          const common = {
            fill,
            stroke,
            strokeWidth,
            onPress: interactive && onRegionPress ? () => onRegionPress(region) : undefined,
          };
          let el;
          switch (region.shape) {
            case 'circle':
              el = <Circle cx={region.cx} cy={region.cy} r={region.r} {...common} />;
              break;
            case 'ellipse':
              el = <Ellipse cx={region.cx} cy={region.cy} rx={region.rx} ry={region.ry} {...common} />;
              break;
            case 'rect':
              el = <Rect x={region.x} y={region.y} width={region.width} height={region.height} rx={region.rx} {...common} />;
              break;
            case 'path':
              el = <Path d={region.d} strokeLinejoin="round" {...common} />;
              break;
            default:
              el = null;
          }
          const center = regionCenter(region);
          const showNum = !fills[region.id];
          return (
            <G key={region.id + '-g'}>
              {el}
              {showNum ? (
                <SvgText
                  x={center.x}
                  y={center.y + 4}
                  fontSize={12}
                  fontWeight="900"
                  fill={stroke}
                  textAnchor="middle"
                  pointerEvents="none">
                  {region.n}
                </SvgText>
              ) : null}
            </G>
          );
        })}
        {page.outlines?.map((outline, index) => (
          <Path
            key={`outline-${index}`}
            d={outline.d}
            fill="none"
            stroke={stroke}
            strokeWidth={outline.width ?? strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            pointerEvents="none"
          />
        ))}
      </Svg>
    </View>
  );
}

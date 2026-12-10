import { useId } from 'react';
import type { ChartData, ExtractedValue } from '../types/psat';

interface ChartViewerProps {
  chartData: ChartData;
  mode: 'practice' | 'review';
  comparePair: [ExtractedValue | null, ExtractedValue | null];
  onSelectValue: (item: ExtractedValue) => void;
}

/**
 * 그래프형 기출 문항용 고해상도 반응형 SVG 차트 뷰어
 * - 각 데이터 포인트를 태블릿에서 넉넉히 탭할 수 있도록 확장된 터치 영역 제공
 */
export function ChartViewer({
  chartData,
  mode,
  comparePair,
  onSelectValue,
}: ChartViewerProps) {
  const titleId = useId();
  const width = 640;
  const height = 310;
  const padLeft = 52;
  const padRight = 28;
  const padTop = 28;
  const padBottom = 46;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const yRange = chartData.yMax - chartData.yMin;
  const yTicks: number[] = [];
  for (let y = chartData.yMin; y <= chartData.yMax; y += chartData.yStep) {
    yTicks.push(y);
  }

  const getX = (index: number) => {
    if (chartData.xLabels.length <= 1) return padLeft + plotWidth / 2;
    return (
      padLeft + (index / (chartData.xLabels.length - 1)) * plotWidth
    );
  };

  const getY = (val: number) =>
    padTop + ((chartData.yMax - val) / yRange) * plotHeight;

  const compareAId = comparePair[0]?.id ?? null;
  const compareBId = comparePair[1]?.id ?? null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 px-4 py-3">
        <h3
          id={titleId}
          className="text-sm font-bold tracking-tight text-slate-900"
        >
          {chartData.title}
        </h3>
        <span className="text-xs font-medium text-slate-500">
          ({chartData.unit})
        </span>
      </div>

      {/* 범례 */}
      <div className="flex flex-wrap items-center gap-4 px-4 pt-3">
        {chartData.series.map((s) => (
          <div
            key={s.id}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700"
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: s.color }}
              aria-hidden="true"
            />
            <span>{s.name}</span>
          </div>
        ))}
      </div>

      <div className="px-2 py-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby={titleId}
          className="h-auto w-full select-none"
        >
          {/* 수평 보조선 및 Y축 눈금 */}
          {yTicks.map((tick) => {
            const yPos = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={yPos}
                  x2={width - padRight}
                  y2={yPos}
                  stroke="#e2e8f0"
                  strokeDasharray={tick === chartData.yMin ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 10}
                  y={yPos + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748b"
                  className="tabular-nums"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* X축 라벨 */}
          {chartData.xLabels.map((label, idx) => {
            const xPos = getX(idx);
            return (
              <g key={label}>
                <line
                  x1={xPos}
                  y1={padTop}
                  x2={xPos}
                  y2={height - padBottom}
                  stroke="#f1f5f9"
                />
                <text
                  x={xPos}
                  y={height - padBottom + 20}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={600}
                  fill="#475569"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* 시리즈 선 및 데이터 포인트 */}
          {chartData.series.map((series, sIdx) => {
            const points = series.values
              .map((v, i) => `${getX(i)},${getY(v)}`)
              .join(' ');
            // 시리즈별로 수치 라벨을 위/아래로 배치해 겹침 방지
            const labelOffsetY = sIdx === 0 ? -12 : 19;

            return (
              <g key={series.id}>
                <polyline
                  fill="none"
                  stroke={series.color}
                  strokeWidth={2.75}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={points}
                />

                {series.values.map((val, i) => {
                  const cx = getX(i);
                  const cy = getY(val);
                  const pointId = `chart-${series.id}-${i}`;
                  const isA = mode === 'review' && compareAId === pointId;
                  const isB = mode === 'review' && compareBId === pointId;
                  const xLabel = chartData.xLabels[i];

                  return (
                    <g
                      key={pointId}
                      role="button"
                      tabIndex={0}
                      aria-label={`${series.name} ${xLabel} ${val} ${
                        mode === 'practice'
                          ? '수치 복사'
                          : '어림산 검증기 비교 선택'
                      }`}
                      onClick={() =>
                        onSelectValue({
                          id: pointId,
                          label: `${series.name} · ${xLabel}`,
                          display: String(val),
                          numeric: val,
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectValue({
                            id: pointId,
                            label: `${series.name} · ${xLabel}`,
                            display: String(val),
                            numeric: val,
                          });
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {/* 태블릿 터치 정확도를 높이기 위한 투명 히트 영역 */}
                      <circle cx={cx} cy={cy} r={18} fill="transparent" />

                      {(isA || isB) && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={10}
                          fill={isA ? '#e0e7ff' : '#d1fae5'}
                          stroke={isA ? '#4f46e5' : '#059669'}
                          strokeWidth={2}
                        />
                      )}

                      <circle
                        cx={cx}
                        cy={cy}
                        r={5}
                        fill="#ffffff"
                        stroke={series.color}
                        strokeWidth={2.5}
                      />

                      <text
                        x={cx}
                        y={cy + labelOffsetY}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={700}
                        fill={series.color}
                        className="tabular-nums"
                      >
                        {isA ? `[A] ${val}` : isB ? `[B] ${val}` : val}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {chartData.footnotes.length > 0 && (
        <ul className="space-y-1 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600">
          {chartData.footnotes.map((note, idx) => (
            <li key={idx}>{note}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

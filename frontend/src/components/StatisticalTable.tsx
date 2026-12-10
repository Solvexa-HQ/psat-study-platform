import { useId } from 'react';
import type { ExtractedValue, TableData, TableHeaderCell } from '../types/psat';

interface StatisticalTableProps {
  tableData: TableData;
  mode: 'practice' | 'review';
  highlightedRows: number[];
  highlightedCols: number[];
  comparePair: [ExtractedValue | null, ExtractedValue | null];
  onToggleRow: (rowIndex: number) => void;
  onToggleCol: (colIndex: number) => void;
  onSelectValue: (item: ExtractedValue) => void;
}

interface PositionedHeader extends TableHeaderCell {
  /** 이 헤더 셀이 커버하는 데이터 열 인덱스 목록 (첫 번째 행 라벨 열 0은 제외하여 0-based 데이터 열로 변환) */
  coveredDataCols: number[];
}

/**
 * 다단 병합 헤더(rowSpan / colSpan)의 각 셀이 어떤 데이터 열에 대응하는지 계산합니다.
 * 첫 번째 열(그리드 열 0)은 행 라벨(구분/지역/국가)로 간주합니다.
 */
function buildHeaderLayout(headers: TableHeaderCell[][]): PositionedHeader[][] {
  const occupied: boolean[][] = headers.map(() => []);
  return headers.map((row, rIdx) => {
    let gridCol = 0;
    return row.map((cell) => {
      while (occupied[rIdx][gridCol]) {
        gridCol += 1;
      }
      const rowSpan = cell.rowSpan ?? 1;
      const colSpan = cell.colSpan ?? 1;
      for (let dr = 0; dr < rowSpan; dr += 1) {
        for (let dc = 0; dc < colSpan; dc += 1) {
          if (occupied[rIdx + dr]) {
            occupied[rIdx + dr][gridCol + dc] = true;
          }
        }
      }
      const coveredDataCols: number[] = [];
      for (let dc = 0; dc < colSpan; dc += 1) {
        const absoluteCol = gridCol + dc;
        if (absoluteCol > 0) {
          coveredDataCols.push(absoluteCol - 1);
        }
      }
      gridCol += colSpan;
      return {
        ...cell,
        coveredDataCols,
      };
    });
  });
}

export function StatisticalTable({
  tableData,
  mode,
  highlightedRows,
  highlightedCols,
  comparePair,
  onToggleRow,
  onToggleCol,
  onSelectValue,
}: StatisticalTableProps) {
  const captionId = useId();
  const positionedHeaders = buildHeaderLayout(tableData.headers);

  const compareAId = comparePair[0]?.id ?? null;
  const compareBId = comparePair[1]?.id ?? null;

  const handleHeaderClick = (coveredCols: number[]) => {
    if (coveredCols.length === 0) return;
    coveredCols.forEach((colIdx) => onToggleCol(colIdx));
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 px-4 py-3">
        <h3
          id={captionId}
          className="text-sm font-bold tracking-tight text-slate-900"
        >
          {tableData.title}
        </h3>
        <span className="text-xs font-medium text-slate-500">
          ({tableData.unit})
        </span>
      </div>

      {/* 키보드 스크롤 및 스크린리더 접근성을 위한 region 래퍼 */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="psat-table-wrapper focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <table className="psat-table text-sm">
          <caption className="sr-only">{tableData.title}</caption>
          <thead>
            {positionedHeaders.map((headerRow, rIdx) => (
              <tr key={rIdx}>
                {headerRow.map((cell, cIdx) => {
                  const isDataHeader = cell.coveredDataCols.length > 0;
                  const isColHighlighted =
                    isDataHeader &&
                    cell.coveredDataCols.every((col) =>
                      highlightedCols.includes(col),
                    );
                  const isCorner = !isDataHeader;

                  return (
                    <th
                      key={`${rIdx}-${cIdx}`}
                      scope={
                        (cell.colSpan ?? 1) > 1 ? 'colgroup' : 'col'
                      }
                      rowSpan={cell.rowSpan}
                      colSpan={cell.colSpan}
                      onClick={() => handleHeaderClick(cell.coveredDataCols)}
                      title={
                        isDataHeader
                          ? '탭하여 열 전체 하이라이트 토글'
                          : undefined
                      }
                      className={[
                        'border-b border-r border-slate-200 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap select-none transition-colors',
                        isCorner
                          ? 'sticky left-0 z-20 bg-slate-100 text-slate-700'
                          : 'cursor-pointer hover:bg-sky-100/80',
                        !isCorner && isColHighlighted
                          ? 'bg-sky-200/90 text-sky-950'
                          : !isCorner
                            ? 'bg-slate-100 text-slate-800'
                            : '',
                      ].join(' ')}
                    >
                      {cell.label}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {tableData.rows.map((row, rowIdx) => {
              const isRowHighlighted = highlightedRows.includes(rowIdx);
              return (
                <tr key={row.rowLabel}>
                  <th
                    scope="row"
                    onClick={() => onToggleRow(rowIdx)}
                    title="탭하여 행 전체 하이라이트 토글"
                    className={[
                      'cursor-pointer border-b border-r border-slate-200 px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap select-none transition-colors',
                      row.isSummary
                        ? 'border-t-2 border-t-slate-300 font-bold'
                        : '',
                      isRowHighlighted
                        ? 'bg-amber-200/90 text-amber-950'
                        : row.isSummary
                          ? 'bg-slate-100 text-slate-900 hover:bg-amber-100/70'
                          : 'bg-white text-slate-800 hover:bg-amber-50',
                    ].join(' ')}
                  >
                    {row.rowLabel}
                  </th>

                  {row.cells.map((cell, colIdx) => {
                    const isColHighlighted = highlightedCols.includes(colIdx);
                    const cellId = `table-${rowIdx}-${colIdx}`;
                    const isCompareA = mode === 'review' && compareAId === cellId;
                    const isCompareB = mode === 'review' && compareBId === cellId;
                    const hasNumeric = typeof cell.numeric === 'number';

                    let bgClass = row.isSummary ? 'bg-slate-50/90' : 'bg-white';
                    if (isCompareA) {
                      bgClass = 'bg-indigo-100 text-indigo-950';
                    } else if (isCompareB) {
                      bgClass = 'bg-emerald-100 text-emerald-950';
                    } else if (isRowHighlighted && isColHighlighted) {
                      bgClass = 'bg-amber-100 text-slate-950';
                    } else if (isRowHighlighted) {
                      bgClass = 'bg-amber-50/90 text-slate-950';
                    } else if (isColHighlighted) {
                      bgClass = 'bg-sky-50/90 text-slate-950';
                    }

                    const colName =
                      tableData.columnLabels[colIdx] ?? `${colIdx + 1}열`;

                    return (
                      <td
                        key={colIdx}
                        className={[
                          'relative border-b border-r border-slate-200 p-0 text-right tabular-nums transition-colors',
                          row.isSummary
                            ? 'border-t-2 border-t-slate-300 font-semibold'
                            : '',
                          bgClass,
                          isCompareA ? 'ring-2 ring-inset ring-indigo-500' : '',
                          isCompareB ? 'ring-2 ring-inset ring-emerald-500' : '',
                        ].join(' ')}
                      >
                        {hasNumeric ? (
                          <button
                            type="button"
                            onClick={() =>
                              onSelectValue({
                                id: cellId,
                                label: `${row.rowLabel} · ${colName}`,
                                display: cell.display,
                                numeric: cell.numeric as number,
                              })
                            }
                            aria-label={`${row.rowLabel} ${colName} ${cell.display} ${
                              mode === 'practice'
                                ? '스크래치패드로 복사'
                                : '어림산 검증기 비교 선택'
                            }`}
                            className="touch-target flex w-full items-center justify-end gap-1 px-3 py-2.5 text-right text-sm text-inherit hover:bg-indigo-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
                          >
                            {isCompareA && (
                              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                                A
                              </span>
                            )}
                            {isCompareB && (
                              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                                B
                              </span>
                            )}
                            <span>{cell.display}</span>
                          </button>
                        ) : (
                          <span className="block px-3 py-2.5 text-center text-slate-400">
                            {cell.display}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {tableData.footnotes.length > 0 && (
        <ul className="space-y-1 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600">
          {tableData.footnotes.map((note, idx) => (
            <li key={idx}>{note}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

import type { Question, QuestionAnswer } from '../types/psat';

/**
 * Phase 1 대표 PSAT 자료해석 기출 유형 시드 데이터 (6문항)
 * - 통계표형(3), 보고서+표 결합형(2), 그래프형(1)으로 구성
 * - 실제 DB 수직 분할 원칙을 반영해 정답·해설은 QUESTION_ANSWERS에 별도 분리
 */
export const SEED_QUESTIONS: Question[] = [
  {
    id: 1,
    examYear: 2024,
    examType: '5급',
    subject: 'DATA_INTERP',
    questionNum: 1,
    materialType: 'TABLE',
    calcTypes: ['GROWTH_RATE', 'RATIO'],
    prompt:
      '다음 <표 1>은 2021년~2023년 권역별 신재생에너지 발전량 현황이다. 이에 대한 설명으로 옳지 않은 것은?',
    tableData: {
      title: '<표 1> 연도별·권역별 신재생에너지 발전량 현황',
      unit: '단위: GWh, %',
      headers: [
        [
          { label: '권역', rowSpan: 2, colSpan: 1 },
          { label: '2021년', rowSpan: 1, colSpan: 2 },
          { label: '2022년', rowSpan: 1, colSpan: 2 },
          { label: '2023년', rowSpan: 1, colSpan: 2 },
        ],
        [
          { label: '발전량' },
          { label: '비중' },
          { label: '발전량' },
          { label: '비중' },
          { label: '발전량' },
          { label: '비중' },
        ],
      ],
      columnLabels: [
        '2021 발전량',
        '2021 비중(%)',
        '2022 발전량',
        '2022 비중(%)',
        '2023 발전량',
        '2023 비중(%)',
      ],
      rows: [
        {
          rowLabel: '수도권',
          cells: [
            { display: '12,500', numeric: 12500 },
            { display: '25.0', numeric: 25.0 },
            { display: '14,560', numeric: 14560 },
            { display: '26.0', numeric: 26.0 },
            { display: '17,280', numeric: 17280 },
            { display: '27.0', numeric: 27.0 },
          ],
        },
        {
          rowLabel: '충청권',
          cells: [
            { display: '9,500', numeric: 9500 },
            { display: '19.0', numeric: 19.0 },
            { display: '10,640', numeric: 10640 },
            { display: '19.0', numeric: 19.0 },
            { display: '11,520', numeric: 11520 },
            { display: '18.0', numeric: 18.0 },
          ],
        },
        {
          rowLabel: '영남권',
          cells: [
            { display: '14,000', numeric: 14000 },
            { display: '28.0', numeric: 28.0 },
            { display: '15,120', numeric: 15120 },
            { display: '27.0', numeric: 27.0 },
            { display: '16,640', numeric: 16640 },
            { display: '26.0', numeric: 26.0 },
          ],
        },
        {
          rowLabel: '호남권',
          cells: [
            { display: '10,000', numeric: 10000 },
            { display: '20.0', numeric: 20.0 },
            { display: '11,200', numeric: 11200 },
            { display: '20.0', numeric: 20.0 },
            { display: '13,440', numeric: 13440 },
            { display: '21.0', numeric: 21.0 },
          ],
        },
        {
          rowLabel: '강원·제주',
          cells: [
            { display: '4,000', numeric: 4000 },
            { display: '8.0', numeric: 8.0 },
            { display: '4,480', numeric: 4480 },
            { display: '8.0', numeric: 8.0 },
            { display: '5,120', numeric: 5120 },
            { display: '8.0', numeric: 8.0 },
          ],
        },
        {
          rowLabel: '합계',
          isSummary: true,
          cells: [
            { display: '50,000', numeric: 50000 },
            { display: '100.0', numeric: 100.0 },
            { display: '56,000', numeric: 56000 },
            { display: '100.0', numeric: 100.0 },
            { display: '64,000', numeric: 64000 },
            { display: '100.0', numeric: 100.0 },
          ],
        },
      ],
      footnotes: [
        '주1) 비중은 해당 연도 전체 발전량 대비 각 권역 발전량의 비율(%)이다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '2021년~2023년 전체 신재생에너지 발전량은 매년 전년 대비 10% 이상 증가하였다.',
      },
      {
        number: 2,
        text: '2023년 수도권의 발전량은 2021년 대비 35% 이상 증가하였다.',
      },
      {
        number: 3,
        text: '2023년 전년 대비 발전량 증가율이 가장 높은 권역은 호남권이다.',
      },
      {
        number: 4,
        text: '2021년 대비 2023년 발전량 증가율이 가장 낮은 권역은 충청권이다.',
      },
      {
        number: 5,
        text: '2021년~2023년 매해 수도권과 영남권의 발전량 합계는 전체 발전량의 50%를 초과한다.',
      },
    ],
  },
  {
    id: 2,
    examYear: 2024,
    examType: '5급',
    subject: 'DATA_INTERP',
    questionNum: 8,
    materialType: 'TABLE',
    calcTypes: ['WEIGHTED_AVG', 'RATIO', 'FRACTION_CMP'],
    prompt:
      '다음 <표 2>는 주요 5개국의 2023년 탄소중립 R&D 투자액과 녹색특허 출원 건수 현황이다. 이에 대한 설명으로 옳은 것은?',
    tableData: {
      title: '<표 2> 주요 5개국 탄소중립 R&D 투자 및 특허 출원 현황 (2023년)',
      unit: '단위: 억 달러, %, 건',
      headers: [
        [
          { label: '국가' },
          { label: '공공 R&D 투자액' },
          { label: '민간 R&D 투자액' },
          { label: '전년 대비 총투자 증가율(%)' },
          { label: '녹색특허 출원 건수' },
        ],
      ],
      columnLabels: [
        '공공 투자(억$)',
        '민간 투자(억$)',
        '총투자 증가율(%)',
        '녹색특허(건)',
      ],
      rows: [
        {
          rowLabel: 'A국',
          cells: [
            { display: '42', numeric: 42 },
            { display: '108', numeric: 108 },
            { display: '12.5', numeric: 12.5 },
            { display: '4,500', numeric: 4500 },
          ],
        },
        {
          rowLabel: 'B국',
          cells: [
            { display: '60', numeric: 60 },
            { display: '140', numeric: 140 },
            { display: '8.0', numeric: 8.0 },
            { display: '5,200', numeric: 5200 },
          ],
        },
        {
          rowLabel: 'C국',
          cells: [
            { display: '35', numeric: 35 },
            { display: '65', numeric: 65 },
            { display: '15.0', numeric: 15.0 },
            { display: '3,400', numeric: 3400 },
          ],
        },
        {
          rowLabel: 'D국',
          cells: [
            { display: '24', numeric: 24 },
            { display: '56', numeric: 56 },
            { display: '5.0', numeric: 5.0 },
            { display: '2,000', numeric: 2000 },
          ],
        },
        {
          rowLabel: 'E국',
          cells: [
            { display: '19', numeric: 19 },
            { display: '51', numeric: 51 },
            { display: '10.0', numeric: 10.0 },
            { display: '2,450', numeric: 2450 },
          ],
        },
        {
          rowLabel: '5개국 합계',
          isSummary: true,
          cells: [
            { display: '180', numeric: 180 },
            { display: '420', numeric: 420 },
            { display: '-' },
            { display: '17,550', numeric: 17550 },
          ],
        },
      ],
      footnotes: [
        '주1) 총 R&D 투자액 = 공공 R&D 투자액 + 민간 R&D 투자액이다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '총 R&D 투자액 중 공공 부문이 차지하는 비중이 가장 높은 국가는 B국이다.',
      },
      {
        number: 2,
        text: '총 R&D 투자액 1억 달러당 녹색특허 출원 건수가 가장 많은 국가는 C국이다.',
      },
      {
        number: 3,
        text: '5개국 전체의 총 R&D 투자액 중 민간 부문 비중은 70.0%이며, 이는 A국의 민간 비중보다 낮다.',
      },
      {
        number: 4,
        text: '2022년 A국의 총 R&D 투자액은 135억 달러를 초과하였다.',
      },
      {
        number: 5,
        text: 'B국과 D국의 녹색특허 출원 건수 합계는 5개국 전체의 45% 이상이다.',
      },
    ],
  },
  {
    id: 3,
    examYear: 2023,
    examType: '5급',
    subject: 'DATA_INTERP',
    questionNum: 14,
    materialType: 'REPORT_TABLE',
    calcTypes: ['RATIO', 'FRACTION_CMP'],
    prompt:
      '다음 <보고서>와 <표 3>은 국내 주요 광역시·도의 전기차 등록 대수 및 충전기 보급 현황이다. <보고서>의 내용 중 <표 3>과 일치하지 않는 것은?',
    reportTitle: '<보고서> 2023년 상반기 주요 지역 전기차 충전 인프라 점검',
    reportBlocks: [
      {
        label: '㉠',
        text: '조사 대상 5개 지역의 전체 충전기 중 완속 충전기가 차지하는 비중은 85%를 초과한다.',
      },
      {
        label: '㉡',
        text: '급속 충전기 1기당 전기차 등록 대수가 가장 적어 급속 충전 여건이 가장 양호한 지역은 경기이다.',
      },
      {
        label: '㉢',
        text: '서울의 전체 충전기 수는 부산과 대구의 전체 충전기 수를 합한 것보다 많다.',
      },
      {
        label: '㉣',
        text: '제주 지역은 5개 지역 중 전기차 1대당 전체 충전기 수(충전기 보급률)가 가장 높다.',
      },
      {
        label: '㉤',
        text: '부산의 전체 충전기 중 급속 충전기가 차지하는 비율은 10%를 초과한다.',
      },
    ],
    tableData: {
      title: '<표 3> 주요 지역별 전기차 등록 및 충전기 보급 현황',
      unit: '단위: 대, 기',
      headers: [
        [
          { label: '지역' },
          { label: '전기차 등록 대수' },
          { label: '급속 충전기' },
          { label: '완속 충전기' },
        ],
      ],
      columnLabels: ['전기차 등록(대)', '급속 충전기(기)', '완속 충전기(기)'],
      rows: [
        {
          rowLabel: '서울',
          cells: [
            { display: '68,000', numeric: 68000 },
            { display: '4,000', numeric: 4000 },
            { display: '42,000', numeric: 42000 },
          ],
        },
        {
          rowLabel: '경기',
          cells: [
            { display: '96,000', numeric: 96000 },
            { display: '6,400', numeric: 6400 },
            { display: '57,600', numeric: 57600 },
          ],
        },
        {
          rowLabel: '부산',
          cells: [
            { display: '30,800', numeric: 30800 },
            { display: '2,200', numeric: 2200 },
            { display: '17,800', numeric: 17800 },
          ],
        },
        {
          rowLabel: '대구',
          cells: [
            { display: '30,000', numeric: 30000 },
            { display: '2,000', numeric: 2000 },
            { display: '20,000', numeric: 20000 },
          ],
        },
        {
          rowLabel: '제주',
          cells: [
            { display: '36,000', numeric: 36000 },
            { display: '2,400', numeric: 2400 },
            { display: '27,600', numeric: 27600 },
          ],
        },
        {
          rowLabel: '5개 지역 합계',
          isSummary: true,
          cells: [
            { display: '260,800', numeric: 260800 },
            { display: '17,000', numeric: 17000 },
            { display: '165,000', numeric: 165000 },
          ],
        },
      ],
      footnotes: [
        '주1) 전체 충전기 수 = 급속 충전기 수 + 완속 충전기 수이다.',
      ],
    },
    choices: [
      { number: 1, text: '㉠' },
      { number: 2, text: '㉡' },
      { number: 3, text: '㉢' },
      { number: 4, text: '㉣' },
      { number: 5, text: '㉤' },
    ],
  },
  {
    id: 4,
    examYear: 2023,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 11,
    materialType: 'GRAPH',
    calcTypes: ['TREND', 'GROWTH_RATE'],
    prompt:
      '다음 <그림>은 2022년 1분기~2023년 4분기 온라인 및 오프라인 유통 매출 지수 추이를 나타낸 것이다. 이에 대한 설명으로 옳은 것은?',
    chartData: {
      title: '<그림> 분기별 온라인·오프라인 유통 매출 지수 추이',
      unit: '기준: 2020년 평균 = 100',
      xLabels: [
        '22.1Q',
        '22.2Q',
        '22.3Q',
        '22.4Q',
        '23.1Q',
        '23.2Q',
        '23.3Q',
        '23.4Q',
      ],
      yMin: 90,
      yMax: 180,
      yStep: 15,
      series: [
        {
          id: 'online',
          name: '온라인 유통',
          color: '#4f46e5',
          values: [120, 126, 132, 145, 138, 148, 155, 170],
        },
        {
          id: 'offline',
          name: '오프라인 유통',
          color: '#d97706',
          values: [98, 102, 100, 108, 104, 106, 105, 112],
        },
      ],
      footnotes: [
        '주1) 그래프의 각 데이터 포인트를 탭하면 수치를 스크래치패드(또는 복습 비교기)로 복사할 수 있습니다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '온라인 유통 매출 지수는 조사 기간 동안 매 분기 전 분기 대비 상승하였다.',
      },
      {
        number: 2,
        text: '온라인과 오프라인 매출 지수의 격차가 가장 작은 분기는 2023년 1분기이다.',
      },
      {
        number: 3,
        text: '2023년 분기 중 전년 동분기 대비 온라인 유통 매출 지수 증가율이 가장 높은 분기는 4분기이다.',
      },
      {
        number: 4,
        text: '2022년 오프라인 유통 매출 지수의 분기 평균은 100 미만이다.',
      },
      {
        number: 5,
        text: '2023년 모든 분기에서 온라인 유통 매출 지수는 전년 동분기 대비 15% 이상 상승하였다.',
      },
    ],
  },
  {
    id: 5,
    examYear: 2024,
    examType: '민경채',
    subject: 'DATA_INTERP',
    questionNum: 5,
    materialType: 'TABLE',
    calcTypes: ['FRACTION_CMP', 'RATIO'],
    prompt:
      '다음 <표 4>는 2023년 K시 공공도서관 연령대별 회원 수와 연간 도서 대출 권수 현황이다. 이에 대한 설명으로 옳지 않은 것은?',
    tableData: {
      title: '<표 4> K시 공공도서관 연령대별 이용 현황 (2023년)',
      unit: '단위: 명, 권',
      headers: [
        [
          { label: '연령대' },
          { label: '등록 회원 수' },
          { label: '연간 대출 권수' },
          { label: '전자책 대출 권수' },
        ],
      ],
      columnLabels: ['등록 회원(명)', '연간 대출(권)', '전자책 대출(권)'],
      rows: [
        {
          rowLabel: '10대 이하',
          cells: [
            { display: '18,000', numeric: 18000 },
            { display: '234,000', numeric: 234000 },
            { display: '23,400', numeric: 23400 },
          ],
        },
        {
          rowLabel: '20대',
          cells: [
            { display: '15,000', numeric: 15000 },
            { display: '150,000', numeric: 150000 },
            { display: '45,000', numeric: 45000 },
          ],
        },
        {
          rowLabel: '30대',
          cells: [
            { display: '20,000', numeric: 20000 },
            { display: '280,000', numeric: 280000 },
            { display: '70,000', numeric: 70000 },
          ],
        },
        {
          rowLabel: '40대',
          cells: [
            { display: '25,000', numeric: 25000 },
            { display: '375,000', numeric: 375000 },
            { display: '60,000', numeric: 60000 },
          ],
        },
        {
          rowLabel: '50대 이상',
          cells: [
            { display: '22,000', numeric: 22000 },
            { display: '242,000', numeric: 242000 },
            { display: '19,360', numeric: 19360 },
          ],
        },
        {
          rowLabel: '합계',
          isSummary: true,
          cells: [
            { display: '100,000', numeric: 100000 },
            { display: '1,281,000', numeric: 1281000 },
            { display: '217,760', numeric: 217760 },
          ],
        },
      ],
      footnotes: [
        '주1) 연간 대출 권수는 종이책과 전자책 대출 권수를 모두 포함한 수치이다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '1인당 연간 대출 권수가 가장 적은 연령대는 50대 이상이다.',
      },
      {
        number: 2,
        text: '1인당 연간 대출 권수가 가장 많은 연령대는 40대이며, 15.0권이다.',
      },
      {
        number: 3,
        text: '연간 대출 권수 중 전자책 대출 비중이 가장 높은 연령대는 20대이다.',
      },
      {
        number: 4,
        text: '30대와 40대의 등록 회원 수 합계는 전체 등록 회원 수의 45%이다.',
      },
      {
        number: 5,
        text: '50대 이상의 종이책 대출 권수는 22만 권을 초과한다.',
      },
    ],
  },
  {
    id: 6,
    examYear: 2023,
    examType: '5급',
    subject: 'DATA_INTERP',
    questionNum: 22,
    materialType: 'REPORT_TABLE',
    calcTypes: ['GROWTH_RATE', 'WEIGHTED_AVG', 'TREND'],
    prompt:
      '다음 <표 5>는 2022년~2023년 주요 5대 산업군별 수출액 및 수입액 현황이다. <보기>에서 옳은 설명만을 모두 고른 것은?',
    reportTitle: '<보기>',
    reportBlocks: [
      {
        label: 'ㄱ.',
        text: '2023년 5대 산업군 전체의 무역수지 흑자 규모는 2022년보다 증가하였다.',
      },
      {
        label: 'ㄴ.',
        text: '2023년 무역수지 흑자 규모가 가장 큰 산업군은 반도체이다.',
      },
      {
        label: 'ㄷ.',
        text: '2022년 대비 2023년 수출액 증가율이 가장 높은 산업군은 자동차이다.',
      },
      {
        label: 'ㄹ.',
        text: '바이오헬스 산업군은 2022년과 2023년 모두 무역수지 적자를 기록하였으나, 적자 폭은 감소하였다.',
      },
    ],
    tableData: {
      title: '<표 5> 주요 5대 산업군별 수출·수입액 현황',
      unit: '단위: 억 달러',
      headers: [
        [
          { label: '산업군', rowSpan: 2, colSpan: 1 },
          { label: '2022년', rowSpan: 1, colSpan: 2 },
          { label: '2023년', rowSpan: 1, colSpan: 2 },
        ],
        [
          { label: '수출액' },
          { label: '수입액' },
          { label: '수출액' },
          { label: '수입액' },
        ],
      ],
      columnLabels: [
        '2022 수출액',
        '2022 수입액',
        '2023 수출액',
        '2023 수입액',
      ],
      rows: [
        {
          rowLabel: '반도체',
          cells: [
            { display: '1,280', numeric: 1280 },
            { display: '720', numeric: 720 },
            { display: '1,024', numeric: 1024 },
            { display: '648', numeric: 648 },
          ],
        },
        {
          rowLabel: '자동차',
          cells: [
            { display: '540', numeric: 540 },
            { display: '160', numeric: 160 },
            { display: '702', numeric: 702 },
            { display: '176', numeric: 176 },
          ],
        },
        {
          rowLabel: '이차전지',
          cells: [
            { display: '100', numeric: 100 },
            { display: '85', numeric: 85 },
            { display: '125', numeric: 125 },
            { display: '102', numeric: 102 },
          ],
        },
        {
          rowLabel: '바이오헬스',
          cells: [
            { display: '160', numeric: 160 },
            { display: '210', numeric: 210 },
            { display: '144', numeric: 144 },
            { display: '189', numeric: 189 },
          ],
        },
        {
          rowLabel: '조선',
          cells: [
            { display: '180', numeric: 180 },
            { display: '45', numeric: 45 },
            { display: '225', numeric: 225 },
            { display: '45', numeric: 45 },
          ],
        },
        {
          rowLabel: '5대 산업 합계',
          isSummary: true,
          cells: [
            { display: '2,260', numeric: 2260 },
            { display: '1,220', numeric: 1220 },
            { display: '2,220', numeric: 2220 },
            { display: '1,160', numeric: 1160 },
          ],
        },
      ],
      footnotes: [
        '주1) 무역수지 = 수출액 - 수입액이다.',
      ],
    },
    choices: [
      { number: 1, text: 'ㄱ, ㄴ' },
      { number: 2, text: 'ㄴ, ㄷ' },
      { number: 3, text: 'ㄱ, ㄷ' },
      { number: 4, text: 'ㄱ, ㄷ, ㄹ' },
      { number: 5, text: 'ㄴ, ㄷ, ㄹ' },
    ],
  },
  // =========================================================================
  // 2026년 7급 공채 자료해석 (5문항: id 7 ~ 11)
  // =========================================================================
  {
    id: 7,
    examYear: 2026,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 1,
    materialType: 'TABLE',
    calcTypes: ['GROWTH_RATE', 'RATIO'],
    prompt:
      '다음 <표>는 2023년~2025년 분야별 K-콘텐츠 해외 수출액 현황이다. 이에 대한 설명으로 옳지 않은 것은?',
    tableData: {
      title: '<표> 연도별·분야별 K-콘텐츠 해외 수출액 현황',
      unit: '단위: 백만 달러, %',
      headers: [
        [
          { label: '분야', rowSpan: 2, colSpan: 1 },
          { label: '2023년', rowSpan: 1, colSpan: 2 },
          { label: '2024년', rowSpan: 1, colSpan: 2 },
          { label: '2025년', rowSpan: 1, colSpan: 2 },
        ],
        [
          { label: '수출액' },
          { label: '비중' },
          { label: '수출액' },
          { label: '비중' },
          { label: '수출액' },
          { label: '비중' },
        ],
      ],
      columnLabels: [
        '2023 수출액',
        '2023 비중(%)',
        '2024 수출액',
        '2024 비중(%)',
        '2025 수출액',
        '2025 비중(%)',
      ],
      rows: [
        {
          rowLabel: '게임',
          cells: [
            { display: '5,500', numeric: 5500 },
            { display: '55.0', numeric: 55.0 },
            { display: '5,830', numeric: 5830 },
            { display: '53.0', numeric: 53.0 },
            { display: '6,250', numeric: 6250 },
            { display: '50.0', numeric: 50.0 },
          ],
        },
        {
          rowLabel: '음악',
          cells: [
            { display: '1,200', numeric: 1200 },
            { display: '12.0', numeric: 12.0 },
            { display: '1,430', numeric: 1430 },
            { display: '13.0', numeric: 13.0 },
            { display: '1,750', numeric: 1750 },
            { display: '14.0', numeric: 14.0 },
          ],
        },
        {
          rowLabel: '영상·방송',
          cells: [
            { display: '1,800', numeric: 1800 },
            { display: '18.0', numeric: 18.0 },
            { display: '1,980', numeric: 1980 },
            { display: '18.0', numeric: 18.0 },
            { display: '2,375', numeric: 2375 },
            { display: '19.0', numeric: 19.0 },
          ],
        },
        {
          rowLabel: '웹툰·출판',
          cells: [
            { display: '1,000', numeric: 1000 },
            { display: '10.0', numeric: 10.0 },
            { display: '1,210', numeric: 1210 },
            { display: '11.0', numeric: 11.0 },
            { display: '1,500', numeric: 1500 },
            { display: '12.0', numeric: 12.0 },
          ],
        },
        {
          rowLabel: '캐릭터·기타',
          cells: [
            { display: '500', numeric: 500 },
            { display: '5.0', numeric: 5.0 },
            { display: '550', numeric: 550 },
            { display: '5.0', numeric: 5.0 },
            { display: '625', numeric: 625 },
            { display: '5.0', numeric: 5.0 },
          ],
        },
        {
          rowLabel: '합계',
          isSummary: true,
          cells: [
            { display: '10,000', numeric: 10000 },
            { display: '100.0', numeric: 100.0 },
            { display: '11,000', numeric: 11000 },
            { display: '100.0', numeric: 100.0 },
            { display: '12,500', numeric: 12500 },
            { display: '100.0', numeric: 100.0 },
          ],
        },
      ],
      footnotes: [
        '주1) 비중은 해당 연도 전체 K-콘텐츠 해외 수출액 대비 각 분야 수출액의 비율(%)이다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '2023년~2025년 전체 K-콘텐츠 해외 수출액은 매년 전년 대비 10% 이상 증가하였다.',
      },
      {
        number: 2,
        text: '2023년 대비 2025년 수출액 증가율이 가장 높은 분야는 웹툰·출판이다.',
      },
      {
        number: 3,
        text: '2024년 대비 2025년 수출액 증가율이 가장 높은 분야는 음악이다.',
      },
      {
        number: 4,
        text: '게임 분야는 2023년~2025년 매년 수출액이 증가하였으나 전체에서 차지하는 비중은 매년 하락하였다.',
      },
      {
        number: 5,
        text: '2025년 음악과 웹툰·출판 수출액의 합계는 영상·방송 수출액보다 크다.',
      },
    ],
  },
  {
    id: 8,
    examYear: 2026,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 6,
    materialType: 'GRAPH',
    calcTypes: ['TREND', 'GROWTH_RATE'],
    prompt:
      '다음 <그림>은 2024년 1분기~2025년 4분기 생성형 AI 클라우드 API 월평균 호출량 지수 추이를 나타낸 것이다. 이에 대한 설명으로 옳은 것은?',
    chartData: {
      title: '<그림> 분기별 생성형 AI 클라우드 API 호출량 지수 추이',
      unit: '기준: 2023년 평균 = 100',
      xLabels: [
        '24.1Q',
        '24.2Q',
        '24.3Q',
        '24.4Q',
        '25.1Q',
        '25.2Q',
        '25.3Q',
        '25.4Q',
      ],
      yMin: 90,
      yMax: 255,
      yStep: 30,
      series: [
        {
          id: 'enterprise',
          name: '기업용 API',
          color: '#4f46e5',
          values: [110, 125, 140, 160, 165, 190, 210, 240],
        },
        {
          id: 'public',
          name: '공공부문 API',
          color: '#0d9488',
          values: [100, 105, 112, 120, 125, 135, 140, 156],
        },
      ],
      footnotes: [
        '주1) 각 분기 포인트를 탭해 수치를 스크래치패드나 복습 어림산 검증기로 바로 복사할 수 있습니다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '기업용 API와 공공부문 API의 지수 격차는 조사 기간 중 매 분기 전 분기 대비 확대되었다.',
      },
      {
        number: 2,
        text: '2025년 4개 분기 중 전년 동분기 대비 기업용 API 지수 증가율이 가장 높은 분기는 4분기이다.',
      },
      {
        number: 3,
        text: '2025년 4개 분기 중 전년 동분기 대비 공공부문 API 지수 증가율이 가장 낮은 분기는 2분기이다.',
      },
      {
        number: 4,
        text: '2025년 모든 분기에서 기업용 API 호출량 지수는 전년 동분기 대비 50% 이상 상승하였다.',
      },
      {
        number: 5,
        text: '2024년 공공부문 API 지수의 분기 평균은 110을 초과한다.',
      },
    ],
  },
  {
    id: 9,
    examYear: 2026,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 12,
    materialType: 'REPORT_TABLE',
    calcTypes: ['RATIO', 'FRACTION_CMP'],
    prompt:
      '다음 <보고서>와 <표>는 2025년 5개 광역시 청년 공공임대주택 공급 및 입주 신청 현황이다. <보고서>의 내용 중 <표>와 일치하지 않는 것은?',
    reportTitle: '<보고서> 2025년 5개 광역시 청년 공공임대주택 청약·입주 분석',
    reportBlocks: [
      {
        label: '㉠',
        text: '5개 광역시 전체의 평균 입주율(공급 호수 대비 입주 호수)은 92%를 초과한다.',
      },
      {
        label: '㉡',
        text: '공급 호수 대비 신청자 수(청약 경쟁률)가 가장 높은 지역은 부산이다.',
      },
      {
        label: '㉢',
        text: '대구는 5개 광역시 중 입주율이 가장 높다.',
      },
      {
        label: '㉣',
        text: '대전과 울산의 공급 호수 합계는 전체 공급 호수의 30%를 초과한다.',
      },
      {
        label: '㉤',
        text: '미입주 호수(공급 호수 - 입주 호수)가 가장 많은 지역은 부산이다.',
      },
    ],
    tableData: {
      title: '<표> 2025년 5개 광역시 청년 공공임대주택 공급·신청·입주 현황',
      unit: '단위: 호, 명',
      headers: [
        [
          { label: '광역시' },
          { label: '공급 호수(호)' },
          { label: '신청자 수(명)' },
          { label: '입주 호수(호)' },
        ],
      ],
      columnLabels: ['공급 호수(호)', '신청자 수(명)', '입주 호수(호)'],
      rows: [
        {
          rowLabel: '대전',
          cells: [
            { display: '2,000', numeric: 2000 },
            { display: '7,600', numeric: 7600 },
            { display: '1,840', numeric: 1840 },
          ],
        },
        {
          rowLabel: '광주',
          cells: [
            { display: '1,600', numeric: 1600 },
            { display: '6,720', numeric: 6720 },
            { display: '1,440', numeric: 1440 },
          ],
        },
        {
          rowLabel: '대구',
          cells: [
            { display: '2,500', numeric: 2500 },
            { display: '9,000', numeric: 9000 },
            { display: '2,375', numeric: 2375 },
          ],
        },
        {
          rowLabel: '울산',
          cells: [
            { display: '1,200', numeric: 1200 },
            { display: '4,200', numeric: 4200 },
            { display: '1,080', numeric: 1080 },
          ],
        },
        {
          rowLabel: '부산',
          cells: [
            { display: '2,700', numeric: 2700 },
            { display: '11,070', numeric: 11070 },
            { display: '2,484', numeric: 2484 },
          ],
        },
        {
          rowLabel: '5개 광역시 합계',
          isSummary: true,
          cells: [
            { display: '10,000', numeric: 10000 },
            { display: '38,590', numeric: 38590 },
            { display: '9,219', numeric: 9219 },
          ],
        },
      ],
      footnotes: [
        '주1) 청약 경쟁률 = 신청자 수 ÷ 공급 호수, 입주율 = (입주 호수 ÷ 공급 호수) × 100(%)이다.',
      ],
    },
    choices: [
      { number: 1, text: '㉠' },
      { number: 2, text: '㉡' },
      { number: 3, text: '㉢' },
      { number: 4, text: '㉣' },
      { number: 5, text: '㉤' },
    ],
  },
  {
    id: 10,
    examYear: 2026,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 18,
    materialType: 'TABLE',
    calcTypes: ['WEIGHTED_AVG', 'RATIO', 'GROWTH_RATE'],
    prompt:
      '다음 <표>는 2025년 국내 주요 5개 공항의 국제선 여객 수, 화물 수송량 및 정시운항률 현황이다. 이에 대한 설명으로 옳은 것은?',
    tableData: {
      title: '<표> 2025년 국내 주요 5개 공항 국제선 운항 실적',
      unit: '단위: 만 명, %, 천 톤',
      headers: [
        [
          { label: '공항' },
          { label: '국제선 여객 수(만 명)' },
          { label: '전년 대비 여객 증가율(%)' },
          { label: '화물 수송량(천 톤)' },
          { label: '정시운항률(%)' },
        ],
      ],
      columnLabels: [
        '국제선 여객(만 명)',
        '여객 증가율(%)',
        '화물 수송량(천 톤)',
        '정시운항률(%)',
      ],
      rows: [
        {
          rowLabel: '인천',
          cells: [
            { display: '6,400', numeric: 6400 },
            { display: '15.0', numeric: 15.0 },
            { display: '2,800', numeric: 2800 },
            { display: '84.0', numeric: 84.0 },
          ],
        },
        {
          rowLabel: '김포',
          cells: [
            { display: '400', numeric: 400 },
            { display: '25.0', numeric: 25.0 },
            { display: '60', numeric: 60 },
            { display: '88.0', numeric: 88.0 },
          ],
        },
        {
          rowLabel: '김해',
          cells: [
            { display: '1,000', numeric: 1000 },
            { display: '20.0', numeric: 20.0 },
            { display: '120', numeric: 120 },
            { display: '86.0', numeric: 86.0 },
          ],
        },
        {
          rowLabel: '제주',
          cells: [
            { display: '300', numeric: 300 },
            { display: '50.0', numeric: 50.0 },
            { display: '20', numeric: 20 },
            { display: '82.0', numeric: 82.0 },
          ],
        },
        {
          rowLabel: '청주',
          cells: [
            { display: '150', numeric: 150 },
            { display: '25.0', numeric: 25.0 },
            { display: '0', numeric: 0 },
            { display: '90.0', numeric: 90.0 },
          ],
        },
        {
          rowLabel: '5개 공항 합계',
          isSummary: true,
          cells: [
            { display: '8,250', numeric: 8250 },
            { display: '-' },
            { display: '3,000', numeric: 3000 },
            { display: '-' },
          ],
        },
      ],
      footnotes: [
        '주1) 여객 수 기준 5개 공항 가중평균 정시운항률은 각 공항 여객 수 비중을 가중치로 산출한다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '2025년 인천공항의 국제선 여객 수 비중은 5개 공항 전체의 80%를 초과한다.',
      },
      {
        number: 2,
        text: '2024년 제주공항의 국제선 여객 수는 220만 명 이상이었다.',
      },
      {
        number: 3,
        text: '2025년 김포공항의 국제선 화물 수송량은 김해공항의 60% 이상이다.',
      },
      {
        number: 4,
        text: '2024년 김포공항의 국제선 여객 수는 300만 명 미만이었다.',
      },
      {
        number: 5,
        text: '2025년 인천공항의 화물 수송 비중은 5개 공항 전체의 90%를 초과하며, 여객 수 기준 5개 공항 가중평균 정시운항률은 인천공항의 정시운항률보다 높다.',
      },
    ],
  },
  {
    id: 11,
    examYear: 2026,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 24,
    materialType: 'REPORT_TABLE',
    calcTypes: ['GROWTH_RATE', 'RATIO', 'TREND'],
    prompt:
      '다음 <표>는 2024년~2025년 주요 5개 분야 국가 R&D 예산 배정 및 집행 현황이다. <보기>에서 옳은 설명만을 모두 고른 것은?',
    reportTitle: '<보기>',
    reportBlocks: [
      {
        label: 'ㄱ.',
        text: '2025년 5개 분야 전체의 예산 집행률(배정액 대비 집행액)은 2024년보다 상승하였다.',
      },
      {
        label: 'ㄴ.',
        text: '2024년 대비 2025년 배정액 증가율이 가장 높은 분야는 우주·항공이다.',
      },
      {
        label: 'ㄷ.',
        text: '2025년 미집행액(배정액 - 집행액)이 가장 큰 분야는 양자·사이버보안이다.',
      },
      {
        label: 'ㄹ.',
        text: '2024년과 2025년 모두 집행률이 95% 이상인 분야는 AI·반도체뿐이다.',
      },
    ],
    tableData: {
      title: '<표> 주요 5개 분야 국가 R&D 예산 배정 및 집행 현황',
      unit: '단위: 조 원',
      headers: [
        [
          { label: '분야', rowSpan: 2, colSpan: 1 },
          { label: '2024년', rowSpan: 1, colSpan: 2 },
          { label: '2025년', rowSpan: 1, colSpan: 2 },
        ],
        [
          { label: '배정액' },
          { label: '집행액' },
          { label: '배정액' },
          { label: '집행액' },
        ],
      ],
      columnLabels: [
        '2024 배정액',
        '2024 집행액',
        '2025 배정액',
        '2025 집행액',
      ],
      rows: [
        {
          rowLabel: 'AI·반도체',
          cells: [
            { display: '4.00', numeric: 4.0 },
            { display: '3.80', numeric: 3.8 },
            { display: '5.00', numeric: 5.0 },
            { display: '4.80', numeric: 4.8 },
          ],
        },
        {
          rowLabel: '바이오·헬스',
          cells: [
            { display: '3.00', numeric: 3.0 },
            { display: '2.70', numeric: 2.7 },
            { display: '3.60', numeric: 3.6 },
            { display: '3.24', numeric: 3.24 },
          ],
        },
        {
          rowLabel: '우주·항공',
          cells: [
            { display: '1.00', numeric: 1.0 },
            { display: '0.85', numeric: 0.85 },
            { display: '1.40', numeric: 1.4 },
            { display: '1.26', numeric: 1.26 },
          ],
        },
        {
          rowLabel: '탄소중립·에너지',
          cells: [
            { display: '2.50', numeric: 2.5 },
            { display: '2.25', numeric: 2.25 },
            { display: '2.50', numeric: 2.5 },
            { display: '2.35', numeric: 2.35 },
          ],
        },
        {
          rowLabel: '양자·사이버보안',
          cells: [
            { display: '1.50', numeric: 1.5 },
            { display: '1.20', numeric: 1.2 },
            { display: '2.00', numeric: 2.0 },
            { display: '1.70', numeric: 1.7 },
          ],
        },
        {
          rowLabel: '5개 분야 합계',
          isSummary: true,
          cells: [
            { display: '12.00', numeric: 12.0 },
            { display: '10.80', numeric: 10.8 },
            { display: '14.50', numeric: 14.5 },
            { display: '13.35', numeric: 13.35 },
          ],
        },
      ],
      footnotes: [
        '주1) 집행률 = (집행액 ÷ 배정액) × 100(%), 미집행액 = 배정액 - 집행액이다.',
      ],
    },
    choices: [
      { number: 1, text: 'ㄱ, ㄴ' },
      { number: 2, text: 'ㄱ, ㄷ' },
      { number: 3, text: 'ㄱ, ㄴ, ㄹ' },
      { number: 4, text: 'ㄴ, ㄷ, ㄹ' },
      { number: 5, text: 'ㄱ, ㄴ, ㄷ, ㄹ' },
    ],
  },
  // =========================================================================
  // 2025년 7급 공채 자료해석 (5문항: id 12 ~ 16)
  // =========================================================================
  {
    id: 12,
    examYear: 2025,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 2,
    materialType: 'TABLE',
    calcTypes: ['FRACTION_CMP', 'RATIO'],
    prompt:
      '다음 <표>는 2024년 전국 5대 권역별 농산물 직거래장터 운영 현황이다. 이에 대한 설명으로 옳지 않은 것은?',
    tableData: {
      title: '<표> 2024년 권역별 농산물 직거래장터 운영 현황',
      unit: '단위: 개소, 억 원, 만 명',
      headers: [
        [
          { label: '권역' },
          { label: '장터 수(개소)' },
          { label: '총매출액(억 원)' },
          { label: '방문객 수(만 명)' },
        ],
      ],
      columnLabels: ['장터 수(개소)', '총매출액(억 원)', '방문객 수(만 명)'],
      rows: [
        {
          rowLabel: '수도권',
          cells: [
            { display: '40', numeric: 40 },
            { display: '240', numeric: 240 },
            { display: '120', numeric: 120 },
          ],
        },
        {
          rowLabel: '강원권',
          cells: [
            { display: '25', numeric: 25 },
            { display: '100', numeric: 100 },
            { display: '40', numeric: 40 },
          ],
        },
        {
          rowLabel: '충청권',
          cells: [
            { display: '30', numeric: 30 },
            { display: '150', numeric: 150 },
            { display: '75', numeric: 75 },
          ],
        },
        {
          rowLabel: '호남권',
          cells: [
            { display: '35', numeric: 35 },
            { display: '245', numeric: 245 },
            { display: '100', numeric: 100 },
          ],
        },
        {
          rowLabel: '영남권',
          cells: [
            { display: '50', numeric: 50 },
            { display: '265', numeric: 265 },
            { display: '165', numeric: 165 },
          ],
        },
        {
          rowLabel: '합계',
          isSummary: true,
          cells: [
            { display: '180', numeric: 180 },
            { display: '1,000', numeric: 1000 },
            { display: '500', numeric: 500 },
          ],
        },
      ],
      footnotes: [
        '주1) 방문객 1인당 평균 구매액 = 총매출액 ÷ 방문객 수(1억 원 ÷ 1만 명 = 1만 원)이다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '장터 1개소당 평균 매출액이 가장 높은 권역은 수도권이다.',
      },
      {
        number: 2,
        text: '방문객 1인당 평균 구매액이 가장 높은 권역은 강원권이다.',
      },
      {
        number: 3,
        text: '전체 5개 권역 평균 방문객 1인당 구매액은 2만 원이다.',
      },
      {
        number: 4,
        text: '영남권의 방문객 수는 전체 방문객 수의 30%를 초과한다.',
      },
      {
        number: 5,
        text: '수도권과 호남권의 총매출 합계는 전체 총매출의 48% 이상이다.',
      },
    ],
  },
  {
    id: 13,
    examYear: 2025,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 7,
    materialType: 'GRAPH',
    calcTypes: ['TREND', 'RATIO', 'GROWTH_RATE'],
    prompt:
      '다음 <그림>은 2021년 상반기~2024년 하반기 KTX 및 SRT 고속철도 반기별 이용객 수 추이이다. 이에 대한 설명으로 옳은 것은?',
    chartData: {
      title: '<그림> 반기별 KTX·SRT 고속철도 이용객 수 추이',
      unit: '단위: 백만 명',
      xLabels: [
        '21.상',
        '21.하',
        '22.상',
        '22.하',
        '23.상',
        '23.하',
        '24.상',
        '24.하',
      ],
      yMin: 0,
      yMax: 55,
      yStep: 10,
      series: [
        {
          id: 'ktx',
          name: 'KTX',
          color: '#2563eb',
          values: [24, 28, 32, 36, 40, 44, 45, 48],
        },
        {
          id: 'srt',
          name: 'SRT',
          color: '#e11d48',
          values: [9, 10, 11, 13, 13, 14, 15, 16],
        },
      ],
      footnotes: [
        '주1) 연간 이용객 수는 해당 연도의 상반기와 하반기 이용객 수의 합계이다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: 'SRT 이용객 수는 조사 기간 동안 매 반기 전 반기 대비 증가하였다.',
      },
      {
        number: 2,
        text: '2024년 연간 고속철도(KTX+SRT) 전체 이용객 수 중 SRT가 차지하는 비중은 정확히 25.0%이다.',
      },
      {
        number: 3,
        text: '2021년 대비 2024년 연간 이용객 수 증가율은 SRT가 KTX보다 높다.',
      },
      {
        number: 4,
        text: '2023년 대비 2024년 연간 KTX 이용객 수 증가율은 15%를 초과한다.',
      },
      {
        number: 5,
        text: '2024년 하반기 KTX 이용객 수는 같은 기간 SRT 이용객 수의 3배를 초과한다.',
      },
    ],
  },
  {
    id: 14,
    examYear: 2025,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 13,
    materialType: 'REPORT_TABLE',
    calcTypes: ['WEIGHTED_AVG', 'RATIO'],
    prompt:
      '다음 <보고서>와 <표>는 2024년 5개 지자체의 생활폐기물 발생량 및 재활용률 현황이다. <보고서>의 내용 중 <표>와 일치하지 않는 것은?',
    reportTitle: '<보고서> 2024년 주요 지자체 생활폐기물 자원순환 성과 점검',
    reportBlocks: [
      {
        label: '㉠',
        text: '5개 지자체 전체의 생활폐기물 재활용률은 정확히 60.0%이다.',
      },
      {
        label: '㉡',
        text: '재활용량이 가장 많은 지자체는 E시이다.',
      },
      {
        label: '㉢',
        text: '비재활용 폐기물량(발생량 - 재활용량)이 가장 많은 지자체는 B시이다.',
      },
      {
        label: '㉣',
        text: 'C시와 D시의 재활용량 합계는 B시의 재활용량보다 적다.',
      },
      {
        label: '㉤',
        text: 'A시와 B시의 발생량 합계는 5개 지자체 전체 발생량의 50%이다.',
      },
    ],
    tableData: {
      title: '<표> 2024년 5개 지자체 생활폐기물 발생량 및 재활용률',
      unit: '단위: 천 톤, %',
      headers: [
        [
          { label: '지자체' },
          { label: '생활폐기물 발생량(천 톤)' },
          { label: '재활용률(%)' },
        ],
      ],
      columnLabels: ['발생량(천 톤)', '재활용률(%)'],
      rows: [
        {
          rowLabel: 'A시',
          cells: [
            { display: '200', numeric: 200 },
            { display: '60.0', numeric: 60.0 },
          ],
        },
        {
          rowLabel: 'B시',
          cells: [
            { display: '300', numeric: 300 },
            { display: '50.0', numeric: 50.0 },
          ],
        },
        {
          rowLabel: 'C시',
          cells: [
            { display: '150', numeric: 150 },
            { display: '70.0', numeric: 70.0 },
          ],
        },
        {
          rowLabel: 'D시',
          cells: [
            { display: '100', numeric: 100 },
            { display: '65.0', numeric: 65.0 },
          ],
        },
        {
          rowLabel: 'E시',
          cells: [
            { display: '250', numeric: 250 },
            { display: '64.0', numeric: 64.0 },
          ],
        },
        {
          rowLabel: '5개 지자체 합계',
          isSummary: true,
          cells: [
            { display: '1,000', numeric: 1000 },
            { display: '-' },
          ],
        },
      ],
      footnotes: [
        '주1) 재활용량 = 발생량 × (재활용률 ÷ 100)이다.',
      ],
    },
    choices: [
      { number: 1, text: '㉠' },
      { number: 2, text: '㉡' },
      { number: 3, text: '㉢' },
      { number: 4, text: '㉣' },
      { number: 5, text: '㉤' },
    ],
  },
  {
    id: 15,
    examYear: 2025,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 19,
    materialType: 'TABLE',
    calcTypes: ['GROWTH_RATE', 'FRACTION_CMP'],
    prompt:
      '다음 <표>는 2022년과 2024년 5개 산업군별 여성 관리자 수 및 여성 관리자 비율 현황이다. 이에 대한 설명으로 옳은 것은?',
    tableData: {
      title: '<표> 산업군별 여성 관리자 수 및 비율 현황',
      unit: '단위: 명, %',
      headers: [
        [
          { label: '산업군', rowSpan: 2, colSpan: 1 },
          { label: '2022년', rowSpan: 1, colSpan: 2 },
          { label: '2024년', rowSpan: 1, colSpan: 2 },
        ],
        [
          { label: '여성 관리자 수' },
          { label: '여성 비율(%)' },
          { label: '여성 관리자 수' },
          { label: '여성 비율(%)' },
        ],
      ],
      columnLabels: [
        '2022 여성 관리자(명)',
        '2022 여성 비율(%)',
        '2024 여성 관리자(명)',
        '2024 여성 비율(%)',
      ],
      rows: [
        {
          rowLabel: 'IT·소프트웨어',
          cells: [
            { display: '400', numeric: 400 },
            { display: '25.0', numeric: 25.0 },
            { display: '560', numeric: 560 },
            { display: '28.0', numeric: 28.0 },
          ],
        },
        {
          rowLabel: '금융·보험',
          cells: [
            { display: '300', numeric: 300 },
            { display: '20.0', numeric: 20.0 },
            { display: '390', numeric: 390 },
            { display: '26.0', numeric: 26.0 },
          ],
        },
        {
          rowLabel: '제조업',
          cells: [
            { display: '500', numeric: 500 },
            { display: '10.0', numeric: 10.0 },
            { display: '600', numeric: 600 },
            { display: '12.0', numeric: 12.0 },
          ],
        },
        {
          rowLabel: '유통·물류',
          cells: [
            { display: '250', numeric: 250 },
            { display: '25.0', numeric: 25.0 },
            { display: '300', numeric: 300 },
            { display: '30.0', numeric: 30.0 },
          ],
        },
        {
          rowLabel: '보건·복지',
          cells: [
            { display: '550', numeric: 550 },
            { display: '55.0', numeric: 55.0 },
            { display: '660', numeric: 660 },
            { display: '60.0', numeric: 60.0 },
          ],
        },
        {
          rowLabel: '5개 산업 합계',
          isSummary: true,
          cells: [
            { display: '2,000', numeric: 2000 },
            { display: '-' },
            { display: '2,510', numeric: 2510 },
            { display: '-' },
          ],
        },
      ],
      footnotes: [
        '주1) 여성 비율(%) = (여성 관리자 수 ÷ 해당 산업군 전체 관리자 수) × 100이다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '2022년 대비 2024년 여성 관리자 수 증가율이 가장 높은 산업군은 IT·소프트웨어이다.',
      },
      {
        number: 2,
        text: '2022년 대비 2024년 여성 관리자 비율(%p) 상승 폭이 가장 큰 산업군은 보건·복지이다.',
      },
      {
        number: 3,
        text: '2024년 전체 관리자 수(남성+여성)가 가장 많은 산업군은 IT·소프트웨어이다.',
      },
      {
        number: 4,
        text: '2024년 5개 산업군 전체 여성 관리자 수는 2022년 대비 30% 이상 증가하였다.',
      },
      {
        number: 5,
        text: '2024년 금융·보험의 전체 관리자 수는 2022년보다 증가하였다.',
      },
    ],
  },
  {
    id: 16,
    examYear: 2025,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 25,
    materialType: 'REPORT_TABLE',
    calcTypes: ['FRACTION_CMP', 'RATIO', 'WEIGHTED_AVG'],
    prompt:
      '다음 <표>는 2024년 주요 5개 국립공원의 탐방객 수, 안전사고 건수 및 탐방로 연장 현황이다. <보기>에서 옳은 설명만을 모두 고른 것은?',
    reportTitle: '<보기>',
    reportBlocks: [
      {
        label: 'ㄱ.',
        text: '탐방객 100만 명당 안전사고 발생 건수가 가장 높은 국립공원은 한라산이다.',
      },
      {
        label: 'ㄴ.',
        text: '탐방로 1km당 탐방객 수가 가장 많은 국립공원은 북한산이다.',
      },
      {
        label: 'ㄷ.',
        text: '북한산의 탐방객 수는 나머지 4개 국립공원 탐방객 수 합계의 80%를 초과한다.',
      },
      {
        label: 'ㄹ.',
        text: '5개 국립공원 전체의 탐방객 100만 명당 안전사고 건수는 내장산보다 높고 지리산보다 낮다.',
      },
    ],
    tableData: {
      title: '<표> 2024년 주요 5개 국립공원 탐방객 및 안전사고 현황',
      unit: '단위: 만 명, 건, km',
      headers: [
        [
          { label: '국립공원' },
          { label: '탐방객 수(만 명)' },
          { label: '안전사고(건)' },
          { label: '탐방로 연장(km)' },
        ],
      ],
      columnLabels: ['탐방객 수(만 명)', '안전사고(건)', '탐방로 연장(km)'],
      rows: [
        {
          rowLabel: '북한산',
          cells: [
            { display: '600', numeric: 600 },
            { display: '90', numeric: 90 },
            { display: '120', numeric: 120 },
          ],
        },
        {
          rowLabel: '지리산',
          cells: [
            { display: '300', numeric: 300 },
            { display: '54', numeric: 54 },
            { display: '200', numeric: 200 },
          ],
        },
        {
          rowLabel: '설악산',
          cells: [
            { display: '250', numeric: 250 },
            { display: '50', numeric: 50 },
            { display: '100', numeric: 100 },
          ],
        },
        {
          rowLabel: '한라산',
          cells: [
            { display: '100', numeric: 100 },
            { display: '22', numeric: 22 },
            { display: '40', numeric: 40 },
          ],
        },
        {
          rowLabel: '내장산',
          cells: [
            { display: '150', numeric: 150 },
            { display: '18', numeric: 18 },
            { display: '50', numeric: 50 },
          ],
        },
        {
          rowLabel: '5개 공원 합계',
          isSummary: true,
          cells: [
            { display: '1,400', numeric: 1400 },
            { display: '234', numeric: 234 },
            { display: '510', numeric: 510 },
          ],
        },
      ],
      footnotes: [
        '주1) 탐방객 100만 명당 안전사고 건수 = 안전사고 건수 ÷ (탐방객 수 ÷ 100)이다.',
      ],
    },
    choices: [
      { number: 1, text: 'ㄱ, ㄴ' },
      { number: 2, text: 'ㄴ, ㄷ' },
      { number: 3, text: 'ㄱ, ㄷ, ㄹ' },
      { number: 4, text: 'ㄱ, ㄴ, ㄹ' },
      { number: 5, text: 'ㄱ, ㄴ, ㄷ, ㄹ' },
    ],
  },
  // =========================================================================
  // 2026년 7급 자료해석 추가 (2문항: id 17 ~ 18 -> 2026 7급 자료해석 총 7문항)
  // =========================================================================
  {
    id: 17,
    examYear: 2026,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 9,
    materialType: 'TABLE',
    calcTypes: ['RATIO', 'WEIGHTED_AVG'],
    prompt:
      '다음 <표>는 2025년 권역별 청년 창업기업 수, 3년 생존율 및 평균 고용인원 현황이다. 이에 대한 설명으로 옳지 않은 것은?',
    tableData: {
      title: '<표> 2025년 권역별 청년 창업기업 현황 및 3년 생존율',
      unit: '단위: 개, %, 명',
      headers: [
        [
          { label: '권역' },
          { label: '신규 창업기업 수(개)' },
          { label: '3년 생존율(%)' },
          { label: '평균 고용인원(명)' },
        ],
      ],
      columnLabels: [
        '신규 창업(개)',
        '3년 생존율(%)',
        '평균 고용인원(명)',
      ],
      rows: [
        {
          rowLabel: '서울',
          cells: [
            { display: '4,000', numeric: 4000 },
            { display: '45.0', numeric: 45.0 },
            { display: '4.5', numeric: 4.5 },
          ],
        },
        {
          rowLabel: '경기·인천',
          cells: [
            { display: '5,000', numeric: 5000 },
            { display: '40.0', numeric: 40.0 },
            { display: '4.0', numeric: 4.0 },
          ],
        },
        {
          rowLabel: '충청·강원',
          cells: [
            { display: '2,000', numeric: 2000 },
            { display: '35.0', numeric: 35.0 },
            { display: '3.5', numeric: 3.5 },
          ],
        },
        {
          rowLabel: '영남',
          cells: [
            { display: '3,000', numeric: 3000 },
            { display: '42.0', numeric: 42.0 },
            { display: '3.8', numeric: 3.8 },
          ],
        },
        {
          rowLabel: '호남·제주',
          cells: [
            { display: '1,000', numeric: 1000 },
            { display: '38.0', numeric: 38.0 },
            { display: '3.2', numeric: 3.2 },
          ],
        },
        {
          rowLabel: '5개 권역 합계',
          isSummary: true,
          cells: [
            { display: '15,000', numeric: 15000 },
            { display: '-' },
            { display: '-' },
          ],
        },
      ],
      footnotes: [
        '주1) 3년 생존 기업 수 = 신규 창업기업 수 × (3년 생존율 ÷ 100)이다.',
      ],
    },
    choices: [
      {
        number: 1,
        text: '3년 생존 기업 수가 가장 많은 권역은 경기·인천이다.',
      },
      {
        number: 2,
        text: '5개 권역 전체의 3년 생존율은 40%를 초과한다.',
      },
      {
        number: 3,
        text: '서울과 호남·제주를 합한 3년 생존 기업 수는 영남권의 2배를 초과한다.',
      },
      {
        number: 4,
        text: '신규 창업기업 수 기준 서울과 경기·인천의 합계 비중은 전체의 60%이다.',
      },
      {
        number: 5,
        text: '3년 생존율이 가장 높은 권역과 가장 낮은 권역의 생존율 격차는 10.0%p이다.',
      },
    ],
  },
  {
    id: 18,
    examYear: 2026,
    examType: '7급',
    subject: 'DATA_INTERP',
    questionNum: 20,
    materialType: 'REPORT_TABLE',
    calcTypes: ['GROWTH_RATE', 'WEIGHTED_AVG'],
    prompt:
      '다음 <표>는 2024년~2025년 주요 4개 온라인 플랫폼의 월간 활성 이용자(MAU)와 1인당 월평균 체류시간 현황이다. <보기>에서 옳은 설명만을 모두 고른 것은?',
    reportTitle: '<보기>',
    reportBlocks: [
      {
        label: 'ㄱ.',
        text: '2025년 총 체류시간(MAU × 1인당 체류시간)이 가장 큰 플랫폼은 Q사이다.',
      },
      {
        label: 'ㄴ.',
        text: '2024년 대비 2025년 MAU 증가율이 가장 높은 플랫폼은 S사이다.',
      },
      {
        label: 'ㄷ.',
        text: '2024년 P사와 Q사의 총 체류시간은 서로 같다.',
      },
      {
        label: 'ㄹ.',
        text: 'R사는 2025년 1인당 월평균 체류시간이 증가하였으므로 총 체류시간도 2024년보다 증가하였다.',
      },
    ],
    tableData: {
      title: '<표> 주요 4개 온라인 플랫폼 MAU 및 1인당 체류시간',
      unit: '단위: 만 명, 시간',
      headers: [
        [
          { label: '플랫폼', rowSpan: 2, colSpan: 1 },
          { label: '2024년', rowSpan: 1, colSpan: 2 },
          { label: '2025년', rowSpan: 1, colSpan: 2 },
        ],
        [
          { label: 'MAU(만 명)' },
          { label: '1인당 체류(시간)' },
          { label: 'MAU(만 명)' },
          { label: '1인당 체류(시간)' },
        ],
      ],
      columnLabels: [
        '2024 MAU',
        '2024 체류시간',
        '2025 MAU',
        '2025 체류시간',
      ],
      rows: [
        {
          rowLabel: 'P사',
          cells: [
            { display: '2,000', numeric: 2000 },
            { display: '18', numeric: 18 },
            { display: '2,200', numeric: 2200 },
            { display: '20', numeric: 20 },
          ],
        },
        {
          rowLabel: 'Q사',
          cells: [
            { display: '1,500', numeric: 1500 },
            { display: '24', numeric: 24 },
            { display: '1,800', numeric: 1800 },
            { display: '25', numeric: 25 },
          ],
        },
        {
          rowLabel: 'R사',
          cells: [
            { display: '1,000', numeric: 1000 },
            { display: '15', numeric: 15 },
            { display: '900', numeric: 900 },
            { display: '16', numeric: 16 },
          ],
        },
        {
          rowLabel: 'S사',
          cells: [
            { display: '500', numeric: 500 },
            { display: '30', numeric: 30 },
            { display: '700', numeric: 700 },
            { display: '30', numeric: 30 },
          ],
        },
      ],
      footnotes: [
        '주1) 플랫폼별 총 체류시간 = MAU × 1인당 월평균 체류시간(단위: 만 시간)이다.',
      ],
    },
    choices: [
      { number: 1, text: 'ㄱ, ㄴ' },
      { number: 2, text: 'ㄴ, ㄷ' },
      { number: 3, text: 'ㄱ, ㄷ, ㄹ' },
      { number: 4, text: 'ㄱ, ㄴ, ㄷ' },
      { number: 5, text: 'ㄱ, ㄴ, ㄷ, ㄹ' },
    ],
  },
  // =========================================================================
  // 2026년 7급 언어논리 (5문항: id 19 ~ 23)
  // =========================================================================
  {
    id: 19,
    examYear: 2026,
    examType: '7급',
    subject: 'VERBAL_LOGIC',
    questionNum: 1,
    materialType: 'PASSAGE',
    calcTypes: ['READING_DETAIL'],
    prompt: '다음 글의 내용과 일치하지 않는 것은?',
    reportTitle: '<제시문> 공공데이터 개방과 가명정보·익명정보의 활용',
    reportBlocks: [
      {
        label: '[1]',
        text: '디지털 행정의 고도화 과정에서 가장 큰 걸림돌로 지목되는 것이 이른바 ‘데이터 사일로(Data Silo)’ 현상이다. 데이터 사일로란 부처 간 정보 시스템이 단절되어 동일한 행정 데이터를 각 기관이 중복 수집·보관하면서도 상호 공유하지 못하는 상태를 의미한다.',
      },
      {
        label: '[2]',
        text: '이러한 단절을 해소하고 데이터 기반 행정을 구현하기 위해 개인정보의 안전한 활용 기법으로 ‘가명처리’와 ‘익명처리’가 구분되어 운용된다. 가명정보는 개인정보의 일부를 삭제하거나 대체하여 추가 정보의 사용 없이는 특정 개인을 알아볼 수 없도록 처리한 정보로, 통계 작성·과학적 연구·공익적 기록보존 목적에 한해 정보주체의 동의 없이도 활용할 수 있다.',
      },
      {
        label: '[3]',
        text: '반면 익명정보는 시간·비용·기술 등을 합리적으로 고려할 때 다른 정보를 결합하더라도 더 이상 개인을 알아볼 수 없도록 처리한 정보이므로 개인정보 보호법의 적용 대상에서 제외된다. 한편 가명정보를 서로 다른 기관 간에 결합하고자 할 때는 반드시 국가가 지정한 데이터 전문기관을 거쳐야 하며, 결합된 정보를 이용해 특정 개인을 다시 식별하려는 행위는 법적으로 엄격히 금지된다.',
      },
    ],
    choices: [
      {
        number: 1,
        text: '부처 간 정보 시스템 단절로 동일한 행정 데이터를 중복 수집·보관하는 현상을 데이터 사일로라고 한다.',
      },
      {
        number: 2,
        text: '가명정보는 공익적 기록보존이나 과학적 연구 목적이라면 정보주체의 동의 없이 활용할 수 있다.',
      },
      {
        number: 3,
        text: '익명정보는 다른 정보를 결합해도 개인을 알아볼 수 없으며 개인정보 보호법의 적용 대상에서 제외된다.',
      },
      {
        number: 4,
        text: '가명정보를 외부 기관과 결합할 때는 당사자 기관 간 자율 협약만으로 데이터 전문기관을 거치지 않고 결합할 수 있다.',
      },
      {
        number: 5,
        text: '결합된 가명정보에서 특정 개인을 다시 식별하려는 행위는 법적으로 금지되어 있다.',
      },
    ],
  },
  {
    id: 20,
    examYear: 2026,
    examType: '7급',
    subject: 'VERBAL_LOGIC',
    questionNum: 5,
    materialType: 'PASSAGE',
    calcTypes: ['LOGIC_ARG', 'INFERENCE'],
    prompt:
      '다음 <조건>이 모두 참일 때, 반드시 참인 것만을 <보기>에서 모두 고른 것은?',
    reportTitle: '<조건> 및 <보기>',
    reportBlocks: [
      {
        label: '(가)',
        text: 'A 정책이 채택되면 B 예산이 증액된다.',
      },
      {
        label: '(나)',
        text: 'B 예산이 증액되거나 C 조례가 개정되면 D 위원회가 신설된다.',
      },
      {
        label: '(다)',
        text: 'D 위원회가 신설되면 E 감사 보고서가 의무화된다.',
      },
      {
        label: '(라)',
        text: 'E 감사 보고서가 의무화되지 않았다.',
      },
      {
        label: 'ㄱ.',
        text: 'A 정책은 채택되지 않았다.',
      },
      {
        label: 'ㄴ.',
        text: 'C 조례는 개정되지 않았다.',
      },
      {
        label: 'ㄷ.',
        text: 'B 예산은 증액되지 않았으며 D 위원회도 신설되지 않았다.',
      },
    ],
    choices: [
      { number: 1, text: 'ㄱ' },
      { number: 2, text: 'ㄴ' },
      { number: 3, text: 'ㄱ, ㄴ' },
      { number: 4, text: 'ㄴ, ㄷ' },
      { number: 5, text: 'ㄱ, ㄴ, ㄷ' },
    ],
  },
  {
    id: 21,
    examYear: 2026,
    examType: '7급',
    subject: 'VERBAL_LOGIC',
    questionNum: 10,
    materialType: 'PASSAGE',
    calcTypes: ['LOGIC_ARG'],
    prompt: '다음 주장을 약화시키는 진술로 가장 적절한 것은?',
    reportTitle: '<주장> K시 인공지능 신호 제어 시스템 효과 분석',
    reportBlocks: [
      {
        label: '주장',
        text: '최근 K시는 도심 주요 간선도로에 인공지능 신호 제어 시스템을 도입한 결과, 도입 후 3개월 만에 해당 구간의 평균 통행 속도가 도입 직전보다 18% 향상되었다. 따라서 인공지능 신호 제어 시스템이 K시 도심 교통 정체를 획기적으로 해소했다고 결론지을 수 있다.',
      },
    ],
    choices: [
      {
        number: 1,
        text: '인공지능 신호 제어 시스템을 도입한 인근 M시에서도 통행 속도가 15% 개선되었다.',
      },
      {
        number: 2,
        text: '도입 후 3개월은 여름방학과 휴가철이 겹쳐 평소보다 K시 도심 진입 차량 수 자체가 25% 감소한 시기였다.',
      },
      {
        number: 3,
        text: '인공지능 신호 제어 시스템 구축에 소요된 예산이 당초 계획보다 10% 절감되었다.',
      },
      {
        number: 4,
        text: 'K시 시민 대상 만족도 조사에서 신호 대기 시간이 줄었다는 응답이 70%를 넘었다.',
      },
      {
        number: 5,
        text: 'K시는 향후 2년 내에 외곽 순환도로에도 동일한 시스템을 확대 설치할 계획이다.',
      },
    ],
  },
  {
    id: 22,
    examYear: 2026,
    examType: '7급',
    subject: 'VERBAL_LOGIC',
    questionNum: 16,
    materialType: 'PASSAGE',
    calcTypes: ['INFERENCE', 'READING_DETAIL'],
    prompt: '다음 글로부터 추론할 수 있는 내용으로 옳지 않은 것은?',
    reportTitle: '<제시문> 전고체 배터리의 구조와 황화물계 전해질 공정',
    reportBlocks: [
      {
        label: '[1]',
        text: '기존 리튬이온 배터리는 액체 전해질을 사용하기 때문에 외부 충격이나 과열 시 누액 및 화재 위험이 상존한다. 또한 반복 충전 과정에서 음극 표면에 나뭇가지 모양의 리튬 결정(덴드라이트)이 자라나 분리막을 뚫을 경우 양극과 음극이 직접 만나 내부 단락이 발생할 수 있다.',
      },
      {
        label: '[2]',
        text: '차세대 대안으로 주목받는 전고체 배터리는 액체 전해질과 분리막의 역할을 하나의 고체 전해질로 대체한다. 고체 전해질은 물리적 강도가 높아 덴드라이트 성장을 효과적으로 억제하고 열적 안정성이 뛰어나다. 다만 고체 전해질과 전극이 딱딱한 고체끼리 맞닿기 때문에 접촉 면적이 좁아 계면 저항이 커지며, 이는 급속 충전 성능을 떨어뜨리는 주요 원인이 된다.',
      },
      {
        label: '[3]',
        text: '이를 보완하기 위해 고체 전해질 중에서도 비교적 연성이 높은 황화물계 소재에 높은 압력을 가해 계면 밀착도를 높이는 공정이 활발히 연구되고 있다. 그러나 황화물계 소재는 대기 중 수분과 반응하면 유독한 황화수소 가스를 발생시키므로, 양산 공정에서는 수분을 극도로 차단하는 초저습 환경(드라이룸) 구축이 필수적이다.',
      },
    ],
    choices: [
      {
        number: 1,
        text: '전고체 배터리는 별도의 분리막 없이 고체 전해질이 전해질과 분리막 기능을 겸한다.',
      },
      {
        number: 2,
        text: '리튬이온 배터리에서 덴드라이트가 분리막을 관통하면 내부 단락 위험이 커진다.',
      },
      {
        number: 3,
        text: '고체 전해질과 전극 사이의 접촉 면적을 넓히면 급속 충전 성능 개선에 도움이 될 수 있다.',
      },
      {
        number: 4,
        text: '황화물계 전고체 배터리를 양산하려면 수분을 철저히 차단하는 설비 투자가 요구된다.',
      },
      {
        number: 5,
        text: '황화물계 고체 전해질은 물리적 강도가 낮아 기존 액체 전해질보다 화재 위험이 더 크다.',
      },
    ],
  },
  {
    id: 23,
    examYear: 2026,
    examType: '7급',
    subject: 'VERBAL_LOGIC',
    questionNum: 22,
    materialType: 'PASSAGE',
    calcTypes: ['LOGIC_ARG', 'INFERENCE'],
    prompt:
      '다음 <조건>을 바탕으로 추론할 때, 정책 제안서를 작성한 사람과 참을 말한 사람을 바르게 짝지은 것은?',
    reportTitle: '<조건> 진실과 거짓 추리',
    reportBlocks: [
      {
        label: '상황',
        text: 'A, B, C, D 4명의 공무원 중 정확히 1명이 이번 정책 제안서를 작성하였다. 아래 4명의 진술 중 오직 1명의 진술만 참이고 나머지 3명의 진술은 모두 거짓이다.',
      },
      {
        label: 'A:',
        text: '“내가 작성하지 않았다.”',
      },
      {
        label: 'B:',
        text: '“C가 작성했다.”',
      },
      {
        label: 'C:',
        text: '“B의 말은 거짓이다.”',
      },
      {
        label: 'D:',
        text: '“B가 작성했다.”',
      },
    ],
    choices: [
      { number: 1, text: '작성자: A, 참을 말한 사람: C' },
      { number: 2, text: '작성자: B, 참을 말한 사람: D' },
      { number: 3, text: '작성자: C, 참을 말한 사람: B' },
      { number: 4, text: '작성자: D, 참을 말한 사람: A' },
      { number: 5, text: '작성자: A, 참을 말한 사람: B' },
    ],
  },
  // =========================================================================
  // 2026년 7급 상황판단 (5문항: id 24 ~ 28)
  // =========================================================================
  {
    id: 24,
    examYear: 2026,
    examType: '7급',
    subject: 'SITUATIONAL',
    questionNum: 2,
    materialType: 'LEGAL_RULE',
    calcTypes: ['LEGAL_APPLY', 'CALC_DECISION'],
    prompt:
      '다음 <규정>에 따라 K시 공공체육관을 이용하려는 갑~무의 1일 이용료 계산으로 옳지 않은 것은?',
    reportTitle: '<규정> K시 공공체육관 이용료 및 감면 조례',
    reportBlocks: [
      {
        label: '제1조',
        text: '(기본 이용료) K시 공공체육관의 1일 기본 이용료는 성인 10,000원, 청소년(만 18세 이하) 6,000원이다.',
      },
      {
        label: '제2조',
        text: '(개인 감면) 다음 각 호의 어느 하나에 해당하는 경우 기본 이용료를 감면한다. ① K시 거주 등록자: 20% 감면 / ② 국가유공자 또는 장애인: 50% 감면 / ③ 다자녀 가정(미성년 자녀 2인 이상) 구성원: 30% 감면.',
      },
      {
        label: '제3조',
        text: '(중복 감면 제한) 제2조의 감면 사유가 둘 이상 중복되는 경우에는 감면 비율이 가장 높은 1개 사유만 적용한다. 다만, 온라인 사전 예약 할인(10%)은 제2조의 감면이 적용된 금액에 대해 추가로 적용할 수 있다(원 단위 미만 절사).',
      },
      {
        label: '제4조',
        text: '(단체 할인) 20명 이상 단체가 동일 날짜에 일괄 예약하는 경우 1인당 기본 이용료에서 25%를 감면하되, 제2조의 개인 감면과 중복 적용하지 않는다(온라인 사전 예약 할인은 중복 가능).',
      },
    ],
    choices: [
      {
        number: 1,
        text: 'K시 거주 성인 갑이 현장 결제하는 경우 이용료는 8,000원이다.',
      },
      {
        number: 2,
        text: 'K시 거주 국가유공자 성인 을이 온라인 사전 예약하는 경우 이용료는 4,500원이다.',
      },
      {
        number: 3,
        text: '타 지역 거주 다자녀 가정 청소년 병이 현장 결제하는 경우 이용료는 4,200원이다.',
      },
      {
        number: 4,
        text: 'K시 거주 다자녀 가정 성인 정이 현장 결제하는 경우 이용료는 5,000원이다.',
      },
      {
        number: 5,
        text: '성인 20명 단체가 온라인 사전 예약으로 일괄 예약하는 경우 1인당 이용료는 6,750원이다.',
      },
    ],
  },
  {
    id: 25,
    examYear: 2026,
    examType: '7급',
    subject: 'SITUATIONAL',
    questionNum: 7,
    materialType: 'LEGAL_RULE',
    calcTypes: ['LEGAL_APPLY'],
    prompt:
      '다음 <규정>과 <달력 조건>을 적용한 정보공개청구 처리 사례로 옳지 않은 것은?',
    reportTitle: '<규정> 정보공개청구 처리 기한 및 <달력 조건>',
    reportBlocks: [
      {
        label: '제1조',
        text: '(결정 기한) 공공기관은 정보공개청구를 받은 날부터 10일 이내에 공개 여부를 결정하여야 한다. 다만, 청구일이 포함된 날은 산입하지 않고 그 다음 날부터 기산한다.',
      },
      {
        label: '제2조',
        text: '(기한 연장) 부득이한 사유로 제1조의 기간 내에 결정할 수 없는 때에는 기간 만료일 다음 날부터 기산하여 10일의 범위에서 연장할 수 있으며, 연장 사유를 청구인에게 지체 없이 문서로 통지해야 한다.',
      },
      {
        label: '제3조',
        text: '(제3자 통지) 공개 청구된 정보가 제3자와 관련이 있는 경우 공공기관은 청구 사실을 제3자에게 지체 없이 통지해야 한다.',
      },
      {
        label: '제4조',
        text: '(말일 연장) 기간의 말일이 토요일 또는 공휴일에 해당하면 그 익일(다음 평일)로 기간이 만료된다.',
      },
      {
        label: '달력',
        text: '2026년 5월 1일(금)은 평일이고 5월 5일(화)은 공휴일(어린이날)이며, 그 외 토·일요일을 제외한 평일은 공휴일이 아니다. (토요일: 5/2, 5/9, 5/16, 5/23)',
      },
    ],
    choices: [
      {
        number: 1,
        text: '2026년 5월 1일(금)에 접수된 청구의 최초 결정 기한 만료일은 5월 11일(월)이다.',
      },
      {
        number: 2,
        text: '5월 1일(금) 접수 건을 부득이한 사유로 최대 기간(10일) 연장한 경우, 연장된 결정 기한 만료일은 5월 21일(목)이다.',
      },
      {
        number: 3,
        text: '5월 6일(수)에 접수된 청구의 최초 결정 기한 만료일은 토요일인 5월 16일이다.',
      },
      {
        number: 4,
        text: '결정 기한을 연장하는 경우 공공기관은 그 연장 사유를 청구인에게 문서로 통지해야 한다.',
      },
      {
        number: 5,
        text: '공개 청구된 정보가 제3자와 관련된 경우 공공기관은 제3자에게 청구 사실을 통지해야 한다.',
      },
    ],
  },
  {
    id: 26,
    examYear: 2026,
    examType: '7급',
    subject: 'SITUATIONAL',
    questionNum: 13,
    materialType: 'PUZZLE_CASE',
    calcTypes: ['CONDITION_PUZZLE'],
    prompt:
      '다음 <조건>을 모두 만족하도록 5개 부서의 대회의실 일정을 배정할 때, 화요일과 목요일에 사용하는 부서를 바르게 짝지은 것은?',
    reportTitle: '<조건> 월~금 5개 부서 대회의실 배정',
    reportBlocks: [
      {
        label: '기본',
        text: '월요일부터 금요일까지 5일간 매일 1개 부서씩 총 5개 부서(기획, 재무, 인사, 법무, 홍보)가 대회의실을 중복 없이 사용한다.',
      },
      {
        label: '(1)',
        text: '기획은 월요일과 금요일에는 사용하지 않는다.',
      },
      {
        label: '(2)',
        text: '재무는 인사보다 바로 전날(연속된 요일)에 사용한다.',
      },
      {
        label: '(3)',
        text: '홍보는 법무보다 앞선 요일에 사용한다.',
      },
      {
        label: '(4)',
        text: '수요일에는 기획이 사용한다.',
      },
      {
        label: '(5)',
        text: '금요일에는 법무가 사용한다.',
      },
    ],
    choices: [
      { number: 1, text: '화요일: 재무, 목요일: 홍보' },
      { number: 2, text: '화요일: 인사, 목요일: 홍보' },
      { number: 3, text: '화요일: 홍보, 목요일: 인사' },
      { number: 4, text: '화요일: 인사, 목요일: 재무' },
      { number: 5, text: '화요일: 재무, 목요일: 인사' },
    ],
  },
  {
    id: 27,
    examYear: 2026,
    examType: '7급',
    subject: 'SITUATIONAL',
    questionNum: 18,
    materialType: 'PUZZLE_CASE',
    calcTypes: ['CONDITION_PUZZLE'],
    prompt:
      '다음 <조건>을 모두 만족하도록 5명 중 TF팀 3명을 선발할 때, 최종 선발된 팀원으로 옳은 것은?',
    reportTitle: '<조건> TF팀 3명 선발 제약 조건',
    reportBlocks: [
      {
        label: '기본',
        text: '갑, 을, 병, 정, 무 5명 중 정확히 3명을 선발하여 TF팀을 구성한다.',
      },
      {
        label: '(1)',
        text: '갑과 을 중 적어도 1명은 선발되어야 한다.',
      },
      {
        label: '(2)',
        text: '병이 선발되면 정은 선발될 수 없다.',
      },
      {
        label: '(3)',
        text: '무가 선발되면 갑도 반드시 선발되어야 한다.',
      },
      {
        label: '(4)',
        text: '을이 선발되면 병도 반드시 선발되어야 한다.',
      },
      {
        label: '(5)',
        text: '정은 반드시 선발된다.',
      },
    ],
    choices: [
      { number: 1, text: '갑, 을, 정' },
      { number: 2, text: '갑, 병, 무' },
      { number: 3, text: '갑, 정, 무' },
      { number: 4, text: '을, 정, 무' },
      { number: 5, text: '병, 정, 무' },
    ],
  },
  {
    id: 28,
    examYear: 2026,
    examType: '7급',
    subject: 'SITUATIONAL',
    questionNum: 23,
    materialType: 'PUZZLE_CASE',
    calcTypes: ['CALC_DECISION'],
    prompt:
      'K기관은 행사 물품 40상자를 48시간 이내에 배송해야 하며, 배송 중 파손 보험 가입이 필수이다. 다음 <표>의 4개 물류 업체 중 조건을 충족하면서 총비용이 가장 적은 업체와 그 총비용은?',
    tableData: {
      title: '<표> 물류 업체별 배송 요금 및 소요시간 비교',
      unit: '단위: 원, 시간',
      headers: [
        [
          { label: '업체' },
          { label: '기본요금(원)' },
          { label: '상자당 요금(원)' },
          { label: '파손 보험료(원)' },
          { label: '배송 소요시간(시간)' },
        ],
      ],
      columnLabels: [
        '기본요금(원)',
        '상자당 요금(원)',
        '파손 보험료(원)',
        '소요시간(시간)',
      ],
      rows: [
        {
          rowLabel: 'A물류',
          cells: [
            { display: '100,000', numeric: 100000 },
            { display: '3,000', numeric: 3000 },
            { display: '30,000', numeric: 30000 },
            { display: '24', numeric: 24 },
          ],
        },
        {
          rowLabel: 'B물류',
          cells: [
            { display: '60,000', numeric: 60000 },
            { display: '4,000', numeric: 4000 },
            { display: '20,000', numeric: 20000 },
            { display: '36', numeric: 36 },
          ],
        },
        {
          rowLabel: 'C물류',
          cells: [
            { display: '40,000', numeric: 40000 },
            { display: '3,500', numeric: 3500 },
            { display: '25,000', numeric: 25000 },
            { display: '60', numeric: 60 },
          ],
        },
        {
          rowLabel: 'D물류',
          cells: [
            { display: '120,000', numeric: 120000 },
            { display: '2,500', numeric: 2500 },
            { display: '40,000', numeric: 40000 },
            { display: '18', numeric: 18 },
          ],
        },
      ],
      footnotes: [
        '주1) 총비용 = 기본요금 + (상자당 요금 × 배송 상자 수) + 파손 보험료이다.',
      ],
    },
    choices: [
      { number: 1, text: 'A물류, 250,000원' },
      { number: 2, text: 'B물류, 240,000원' },
      { number: 3, text: 'C물류, 205,000원' },
      { number: 4, text: 'D물류, 260,000원' },
      { number: 5, text: 'B물류, 220,000원' },
    ],
  },
];

/**
 * 수직 분할된 정답·해설 데이터
 * Phase 3 Spring Boot 연동 시 서버 측 채점 응답(POST /api/attempts)으로 대체됩니다.
 */
export const QUESTION_ANSWERS: Record<number, QuestionAnswer> = {
  1: {
    questionId: 1,
    correctChoice: 4,
    estimationTip:
      '비중 변화만으로 증가율 대소를 빠르게 판별할 수 있습니다. 2021→2023년 비중이 28%→26%로 2%p 하락한 영남권이 충청권(19%→18%, -1%p)보다 증가율이 더 낮습니다.',
    explanationLines: [
      '① (O) 2022년 전체 증가율은 +6,000/50,000 = +12.0%, 2023년은 +8,000/56,000 ≈ +14.29%로 모두 10% 이상입니다.',
      '② (O) 수도권은 12,500 → 17,280으로 +4,780 증가하여 증가율은 38.24%입니다(35% 이상).',
      '③ (O) 2023년 전년 대비 증가율은 호남권(+20.00%)이 수도권(+18.68%), 강원·제주(+14.29%)보다 가장 높습니다.',
      '④ (X) 2021년 대비 2023년 증가율은 충청권이 +2,020/9,500 ≈ +21.26%인 반면, 영남권은 +2,640/14,000 ≈ +18.86%로 영남권이 가장 낮습니다.',
      '⑤ (O) 수도권+영남권 비중은 2021년 53.0%, 2022년 53.0%, 2023년 53.0%로 매해 50%를 초과합니다.',
    ],
  },
  2: {
    questionId: 2,
    correctChoice: 3,
    estimationTip:
      '전체 합계 행(공공 180, 민간 420)을 먼저 더하면 총 600억 달러로 민간 비중이 정확히 70%임을 3초 안에 파악할 수 있습니다.',
    explanationLines: [
      '① (X) 공공 비중은 C국이 35/100 = 35.0%로 B국(60/200 = 30.0%)보다 높습니다.',
      '② (X) 1억 달러당 특허 건수는 E국이 2,450/70 = 35.0건으로 C국(3,400/100 = 34.0건)보다 많습니다.',
      '③ (O) 5개국 전체 민간 비중은 420/600 = 70.0%이며, A국의 민간 비중은 108/150 = 72.0%이므로 전체 비중이 더 낮습니다.',
      '④ (X) 2022년 A국 총투자액은 150 ÷ 1.125 = 133.33억 달러로 135억 달러 미만입니다.',
      '⑤ (X) B국+D국 특허 합계는 7,200건으로 전체(17,550건)의 약 41.0%입니다(45% 미만).',
    ],
  },
  3: {
    questionId: 3,
    correctChoice: 2,
    estimationTip:
      '급속 충전기 1기당 전기차 수를 15대 기준으로 비교하면 경기는 정확히 15.0대(6,400×15=96,000), 부산은 2,200×15=33,000보다 적은 30,800대(14.0대)임을 암산으로 바로 잡아낼 수 있습니다.',
    explanationLines: [
      '㉠ (O) 전체 충전기 182,000기 중 완속 165,000기로 약 90.66%입니다(85% 초과).',
      '㉡ (X) 급속 1기당 전기차 수는 부산이 30,800/2,200 = 14.0대로 가장 적어(경기·대구·제주 15.0대, 서울 17.0대) 경기가 아닌 부산이 가장 양호합니다.',
      '㉢ (O) 서울 전체 충전기(46,000기) > 부산(20,000기) + 대구(22,000기) = 42,000기입니다.',
      '㉣ (O) 전기차 1대당 전체 충전기 수는 제주 30,000/36,000 ≈ 0.833기로 5개 지역 중 가장 높습니다.',
      '㉤ (O) 부산의 급속 충전기 비중은 2,200/20,000 = 11.0%로 10%를 초과합니다.',
    ],
  },
  4: {
    questionId: 4,
    correctChoice: 5,
    estimationTip:
      '2022년 분기값의 15%(10% + 5%)를 머릿속으로 더해 2023년 동분기 값과 비교하세요: 120×1.15=138(딱 일치), 126×1.15=144.9(<148), 132×1.15=151.8(<155), 145×1.15=166.75(<170).',
    explanationLines: [
      '① (X) 온라인 지수는 22.4Q(145) → 23.1Q(138)에서 전 분기 대비 하락했습니다.',
      '② (X) 온·오프라인 격차는 22.1Q가 22p(120-98)로 가장 작습니다(23.1Q는 34p).',
      '③ (X) 2023년 전년 동분기 대비 온라인 증가율은 2Q(+17.46%, 22/126)가 4Q(+17.24%, 25/145)보다 높습니다.',
      '④ (X) 2022년 오프라인 평균은 (98+102+100+108)/4 = 102.0으로 100 이상입니다.',
      '⑤ (O) 2023년 1~4Q 온라인 전년 동분기 대비 증가율은 각각 +15.00%, +17.46%, +17.42%, +17.24%로 모두 15% 이상입니다.',
    ],
  },
  5: {
    questionId: 5,
    correctChoice: 1,
    estimationTip:
      '20대는 150,000 ÷ 15,000 = 정확히 10.0권이고, 50대 이상은 22,000 × 11 = 242,000(11.0권)이므로 10초 안에 ①이 틀렸음을 판별할 수 있습니다.',
    explanationLines: [
      '① (X) 1인당 연간 대출 권수는 20대가 10.0권으로 가장 적으며, 50대 이상은 11.0권입니다.',
      '② (O) 40대는 375,000 / 25,000 = 15.0권으로 전 연령대 중 가장 많습니다.',
      '③ (O) 전자책 비중은 20대가 45,000/150,000 = 30.0%로 가장 높습니다(30대 25.0%, 40대 16.0%).',
      '④ (O) 30대(20,000) + 40대(25,000) = 45,000명으로 전체(100,000명)의 정확히 45%입니다.',
      '⑤ (O) 50대 이상 종이책 대출은 242,000 - 19,360 = 222,640권으로 22만 권을 초과합니다.',
    ],
  },
  6: {
    questionId: 6,
    correctChoice: 4,
    estimationTip:
      '선지 조합을 보면 ㄴ의 진위만 판별해도 ①, ②, ⑤를 즉시 소거할 수 있습니다. 2023년 자동차 흑자(702-176=526)가 반도체(1,024-648=376)를 크게 앞섭니다.',
    explanationLines: [
      'ㄱ. (O) 전체 무역수지는 2022년 +1,040억 달러(2,260-1,220) → 2023년 +1,060억 달러(2,220-1,160)로 20억 달러 증가했습니다.',
      'ㄴ. (X) 2023년 무역수지 흑자 1위는 자동차(+526억 달러)이며, 반도체는 +376억 달러입니다.',
      'ㄷ. (O) 수출액 증가율은 자동차 +30.0%(+162/540) > 이차전지·조선 각 +25.0%로 자동차가 가장 높습니다.',
      'ㄹ. (O) 바이오헬스 무역수지는 2022년 -50억 달러 → 2023년 -45억 달러로 연속 적자이나 적자 폭이 5억 달러 줄었습니다.',
    ],
  },
  7: {
    questionId: 7,
    correctChoice: 3,
    estimationTip:
      '비중 증가율(신규 비중 ÷ 기존 비중)이 클수록 수출액 증가율도 큽니다. 2024→2025년 웹툰·출판 비중은 11%→12%(+1/11 ≈ +9.1%)인 반면 음악은 13%→14%(+1/13 ≈ +7.7%)이므로 웹툰·출판이 더 높습니다.',
    explanationLines: [
      '① (O) 전체 수출액 증가율은 2024년 +1,000/10,000 = +10.0%, 2025년 +1,500/11,000 ≈ +13.64%로 매년 10% 이상입니다.',
      '② (O) 2023→2025년 증가율은 웹툰·출판(+50.0%) > 음악(+45.8%) > 영상·방송(+31.9%) 순입니다.',
      '③ (X) 2024→2025년 증가율은 웹툰·출판이 +290/1,210 ≈ +23.97%로 음악(+320/1,430 ≈ +22.38%)보다 높습니다.',
      '④ (O) 게임 수출액은 5,500→5,830→6,250으로 매해 늘었으나 비중은 55%→53%→50%로 매해 하락했습니다.',
      '⑤ (O) 2025년 음악(1,750) + 웹툰·출판(1,500) = 3,250 > 영상·방송(2,375)입니다.',
    ],
  },
  8: {
    questionId: 8,
    correctChoice: 4,
    estimationTip:
      '전년 동분기 대비 50% 이상인지 볼 때는 2024년 값의 절반을 더해 보세요: 110+55=165(일치), 125+62.5=187.5(<190), 140+70=210(일치), 160+80=240(일치)로 암산 5초 만에 ④가 정답임을 확인합니다.',
    explanationLines: [
      '① (X) 지수 격차는 24.4Q(40)와 25.1Q(40)가 동일하여 매 분기 확대된 것은 아닙니다.',
      '② (X) 2025년 기업용 API 전년 동분기 대비 증가율은 2분기(+52.0%, 65/125)가 4분기(+50.0%, 80/160)보다 높습니다.',
      '③ (X) 2025년 공공부문 전년 동분기 대비 증가율은 1·3분기가 각 +25.0%로 가장 낮습니다(2분기는 +28.6%).',
      '④ (O) 2025년 1~4Q 기업용 API 전년 동분기 대비 증가율은 각각 +50.0%, +52.0%, +50.0%, +50.0%로 모두 50% 이상입니다.',
      '⑤ (X) 2024년 공공부문 분기 평균은 (100+105+112+120)/4 = 109.25로 110 이하입니다.',
    ],
  },
  9: {
    questionId: 9,
    correctChoice: 2,
    estimationTip:
      '부산과 광주의 경쟁률을 4배 기준으로 비교하세요: 광주는 1,600×4=6,400보다 320 초과(4.20:1), 부산은 2,700×4=10,800보다 270 초과(4.10:1)이므로 광주가 더 높습니다.',
    explanationLines: [
      '㉠ (O) 전체 평균 입주율은 9,219 / 10,000 = 92.19%로 92%를 초과합니다.',
      '㉡ (X) 청약 경쟁률은 광주가 6,720/1,600 = 4.20:1로 부산(11,070/2,700 = 4.10:1)보다 높아 광주가 1위입니다.',
      '㉢ (O) 대구 입주율은 2,375/2,500 = 95.0%로 5개 광역시 중 가장 높습니다.',
      '㉣ (O) 대전(2,000) + 울산(1,200) = 3,200호로 전체(10,000호)의 32.0%입니다.',
      '㉤ (O) 미입주 호수는 부산 216호 > 대전·광주 각 160호 > 대구 125호 > 울산 120호입니다.',
    ],
  },
  10: {
    questionId: 10,
    correctChoice: 5,
    estimationTip:
      '인천(84.0%)보다 정시운항률이 낮은 공항은 제주(300명, 82.0%)뿐이고 김해(1,000명, 86.0%)·김포(400명, 88.0%)·청주(150명, 90.0%)가 훨씬 큰 가중치로 84%를 상회하므로 가중평균은 계산 없이도 84% 초과입니다.',
    explanationLines: [
      '① (X) 인천 여객 비중은 6,400 / 8,250 ≈ 77.58%로 80% 미만입니다.',
      '② (X) 2024년 제주 여객은 300 ÷ 1.5 = 200만 명입니다(220만 명 미만).',
      '③ (X) 김포 화물(60)은 김해 화물(120)의 정확히 50%입니다.',
      '④ (X) 2024년 김포 여객은 400 ÷ 1.25 = 320만 명입니다(300만 명 초과).',
      '⑤ (O) 인천 화물 비중은 2,800/3,000 ≈ 93.3%(90% 초과)이며, 5개 공항 가중평균 정시운항률은 약 84.47%로 인천(84.0%)보다 높습니다.',
    ],
  },
  11: {
    questionId: 11,
    correctChoice: 3,
    estimationTip:
      '2025년 미집행액은 뺄셈만으로 즉시 확인됩니다: 바이오·헬스(3.60-3.24=0.36조)가 양자·사이버보안(2.00-1.70=0.30조)보다 크므로 ㄷ을 소거하면 ③만 남습니다.',
    explanationLines: [
      'ㄱ. (O) 전체 집행률은 2024년 10.8/12.0 = 90.0% → 2025년 13.35/14.5 ≈ 92.07%로 상승했습니다.',
      'ㄴ. (O) 배정액 증가율은 우주·항공(+40.0%) > 양자·사이버보안(+33.3%) > AI·반도체(+25.0%) 순입니다.',
      'ㄷ. (X) 2025년 미집행액은 바이오·헬스가 0.36조 원으로 양자·사이버보안(0.30조 원)보다 큽니다.',
      'ㄹ. (O) AI·반도체만 2024년 95.0%, 2025년 96.0%로 두 해 모두 95% 이상입니다.',
    ],
  },
  12: {
    questionId: 12,
    correctChoice: 1,
    estimationTip:
      '수도권(240÷40=6.0억)과 호남권(245÷35=7.0억)만 비교하면 3초 만에 ①이 오답임을 잡아낼 수 있습니다.',
    explanationLines: [
      '① (X) 장터 1개소당 매출은 호남권이 245/35 = 7.0억 원으로 수도권(240/40 = 6.0억 원)보다 높습니다.',
      '② (O) 방문객 1인당 구매액은 강원권이 100/40 = 2.5만 원으로 가장 높습니다(호남권 2.45만 원).',
      '③ (O) 전체 평균은 1,000억 ÷ 500만 명 = 정확히 2.0만 원입니다.',
      '④ (O) 영남권 방문객 비중은 165/500 = 33.0%로 30%를 초과합니다.',
      '⑤ (O) 수도권(240) + 호남권(245) = 485억 원으로 전체(1,000억 원)의 48.5%입니다.',
    ],
  },
  13: {
    questionId: 13,
    correctChoice: 2,
    estimationTip:
      '2024년 KTX 합계(45+48=93)와 SRT 합계(15+16=31)를 구하면 93 = 31 × 3이므로 전체(124) 중 SRT 비중이 정확히 1/4 = 25.0%임을 암산으로 바로 확인할 수 있습니다.',
    explanationLines: [
      '① (X) SRT는 22.하(13) → 23.상(13)으로 변동이 없었습니다.',
      '② (O) 2024년 KTX(93) + SRT(31) = 124백만 명이며 SRT 비중은 31/124 = 정확히 25.0%입니다.',
      '③ (X) 2021→2024년 연간 증가율은 KTX(+78.8%, 52→93)가 SRT(+63.2%, 19→31)보다 높습니다.',
      '④ (X) 2023→2024년 KTX 증가율은 (93-84)/84 = 9/84 ≈ +10.7%로 15% 미만입니다.',
      '⑤ (X) 2024년 하반기 KTX(48)는 SRT(16)의 정확히 3배이며 초과하지 않습니다.',
    ],
  },
  14: {
    questionId: 14,
    correctChoice: 4,
    estimationTip:
      '각 지자체 재활용량을 간단히 암산하세요: A=120, B=150, C=105, D=65, E=160. 합계 600(60%)과 C+D=170 > B(150)가 한눈에 보입니다.',
    explanationLines: [
      '㉠ (O) 전체 재활용량 600천 톤 ÷ 전체 발생량 1,000천 톤 = 정확히 60.0%입니다.',
      '㉡ (O) 재활용량은 E시(160천 톤)가 가장 많습니다.',
      '㉢ (O) 비재활용량은 B시(150천 톤)가 E시(90), A시(80)보다 가장 많습니다.',
      '㉣ (X) C시(105) + D시(65) = 170천 톤으로 B시(150천 톤)보다 20천 톤 더 많습니다.',
      '㉤ (O) A시(200) + B시(300) = 500천 톤으로 전체(1,000천 톤)의 50%입니다.',
    ],
  },
  15: {
    questionId: 15,
    correctChoice: 1,
    estimationTip:
      '증가율 40%(160/400)인 IT·소프트웨어가 나머지(금융 +30%, 제조·유통·보건 각 +20%)를 압도하므로 ①번 선지 검산만으로 바로 정답을 확정할 수 있습니다.',
    explanationLines: [
      '① (O) 여성 관리자 수 증가율은 IT·소프트웨어(+40.0%)가 금융·보험(+30.0%) 및 나머지 3개 산업(+20.0%)보다 가장 높습니다.',
      '② (X) 여성 비율 상승 폭은 금융·보험이 +6.0%p(20%→26%)로 보건·복지(+5.0%p)보다 큽니다.',
      '③ (X) 2024년 전체 관리자 수는 제조업이 600÷0.12 = 5,000명으로 IT(560÷0.28 = 2,000명)보다 훨씬 많습니다.',
      '④ (X) 전체 여성 관리자 수는 2,000 → 2,510명으로 +25.5% 증가했습니다(30% 미만).',
      '⑤ (X) 금융·보험 전체 관리자 수는 2022년 300÷0.20 = 1,500명, 2024년 390÷0.26 = 1,500명으로 동일합니다.',
    ],
  },
  16: {
    questionId: 16,
    correctChoice: 4,
    estimationTip:
      '북한산(600)과 나머지 4개 합계(1,400-600=800)의 비율은 600/800 = 75%이므로 ㄷ(80% 초과)을 즉시 소거하면 답이 좁혀집니다.',
    explanationLines: [
      'ㄱ. (O) 100만 명당 안전사고 건수는 한라산 22.0건 > 설악산 20.0건 > 지리산 18.0건 > 북한산 15.0건 > 내장산 12.0건입니다.',
      'ㄴ. (O) 탐방로 1km당 탐방객 수는 북한산이 600/120 = 5.0만 명으로 가장 많습니다.',
      'ㄷ. (X) 북한산(600만 명)은 나머지 4개 합계(800만 명)의 75.0%로 80% 미만입니다.',
      'ㄹ. (O) 전체 평균은 234 ÷ 14 ≈ 16.71건으로 내장산(12.0건)보다 높고 지리산(18.0건)보다 낮습니다.',
    ],
  },
  17: {
    questionId: 17,
    correctChoice: 3,
    estimationTip:
      '영남권 생존기업 수는 3,000×0.42=1,260개로 2배면 2,520개입니다. 서울(1,800)+호남·제주(380)=2,180개는 2,520개에 크게 못 미칩니다.',
    explanationLines: [
      '① (O) 3년 생존 기업 수는 경기·인천(2,000개) > 서울(1,800개) > 영남(1,260개) > 충청·강원(700개) > 호남·제주(380개) 순입니다.',
      '② (O) 전체 생존 기업 6,140개 ÷ 15,000개 = 40.93%로 40%를 초과합니다.',
      '③ (X) 서울(1,800) + 호남·제주(380) = 2,180개로 영남권(1,260)의 2배(2,520개) 미만입니다.',
      '④ (O) 서울(4,000) + 경기·인천(5,000) = 9,000개로 전체(15,000)의 정확히 60%입니다.',
      '⑤ (O) 최고 서울(45.0%) - 최저 충청·강원(35.0%) = 10.0%p입니다.',
    ],
  },
  18: {
    questionId: 18,
    correctChoice: 4,
    estimationTip:
      'R사는 MAU가 -10% 감소했고 체류시간은 +1/15(+6.7%)만 늘었으므로 곱셈 근사(-10% + 6.7% ≈ -3.3%)로 총 체류시간이 줄었음을 암산으로 바로 파악할 수 있습니다.',
    explanationLines: [
      'ㄱ. (O) 2025년 총 체류시간은 Q사 45,000만 시간(1,800×25) > P사 44,000만 시간(2,200×20) > S사 21,000 > R사 14,400 순입니다.',
      'ㄴ. (O) MAU 증가율은 S사(+40%) > Q사(+20%) > P사(+10%) > R사(-10%)입니다.',
      'ㄷ. (O) 2024년 P사(2,000×18 = 36,000)와 Q사(1,500×24 = 36,000)는 정확히 같습니다.',
      'ㄹ. (X) R사 총 체류시간은 2024년 15,000만 시간 → 2025년 14,400만 시간(900×16)으로 오히려 감소했습니다.',
    ],
  },
  19: {
    questionId: 19,
    correctChoice: 4,
    estimationTip:
      '언어논리 일치·부합 문항에서는 ‘반드시 ~해야 한다’를 ‘~없이 자율적으로 할 수 있다’로 뒤집는 선지 함정을 먼저 체크하세요.',
    explanationLines: [
      '① (O) [1]문단에서 데이터 사일로의 정의와 정확히 일치합니다.',
      '② (O) [2]문단에서 통계 작성·과학적 연구·공익적 기록보존 목적의 가명정보 활용 기준과 일치합니다.',
      '③ (O) [3]문단에서 익명정보는 개인정보 보호법 적용 대상에서 제외된다고 명시되어 있습니다.',
      '④ (X) [3]문단에 따라 기관 간 가명정보 결합 시에는 반드시 국가가 지정한 데이터 전문기관을 거쳐야 합니다.',
      '⑤ (O) [3]문단 마지막 문장과 정확히 일치합니다.',
    ],
  },
  20: {
    questionId: 20,
    correctChoice: 5,
    estimationTip:
      '부정 사실 (라) `¬E`에서 출발해 대우(Contraposition)로 연쇄 역추적하면 `¬E → ¬D → (¬B ∧ ¬C) → ¬A`가 10초 안에 도출됩니다.',
    explanationLines: [
      '• (라) `¬E`와 (다) `D → E`의 대우에 의해 `¬D`(D 위원회 미신설)가 반드시 참입니다.',
      '• `¬D`와 (나) `(B ∨ C) → D`의 대우에 의해 `¬B ∧ ¬C`(B 예산 미증액 및 C 조례 미개정)가 반드시 참입니다.',
      '• `¬B`와 (가) `A → B`의 대우에 의해 `¬A`(A 정책 미채택)도 반드시 참이므로 ㄱ, ㄴ, ㄷ 모두 참입니다.',
    ],
  },
  21: {
    questionId: 21,
    correctChoice: 2,
    estimationTip:
      '인과관계 주장을 약화시키는 정석 패턴은 ‘결과(통행 속도 향상)를 설명할 수 있는 제3의 원인(교통량 자체 감소)’을 제시하는 것입니다.',
    explanationLines: [
      '① (강화) 타 도시의 유사한 성공 사례는 시스템 효과를 뒷받침합니다.',
      '② (약화·정답) 여름방학·휴가철로 차량 수 자체가 25% 줄었다면 속도 향상이 AI 신호 시스템 덕분이라는 인과관계가 크게 약화됩니다.',
      '③ (무관) 예산 절감은 교통 정체 해소 효과와 논리적 관련이 없습니다.',
      '④ (강화) 시민 체감 대기 시간 감소는 주장을 지지합니다.',
      '⑤ (무관) 향후 확대 계획은 도입 효과의 근거가 아닙니다.',
    ],
  },
  22: {
    questionId: 22,
    correctChoice: 5,
    estimationTip:
      '과학 지문 추론에서는 소재별 특성(고체 전해질 전체의 장점 vs 황화물계 특유의 단점)을 서로 뒤섞어 놓은 오답 선지를 경계하세요.',
    explanationLines: [
      '① (O) [2]문단에서 고체 전해질이 액체 전해질과 분리막 역할을 하나로 대체한다고 설명합니다.',
      '② (O) [1]문단에서 덴드라이트가 분리막을 뚫으면 내부 단락이 발생한다고 명시합니다.',
      '③ (O) [2]문단의 접촉 면적 부족 → 계면 저항 증가 → 급속 충전 저하 인과에서 타당하게 추론됩니다.',
      '④ (O) [3]문단의 초저습 환경(드라이룸) 필수 내용에서 추론 가능합니다.',
      '⑤ (X) 고체 전해질은 열적 안정성이 뛰어나 화재 위험이 낮으며, 황화물계의 단점은 수분 접촉 시 황화수소 가스 발생입니다.',
    ],
  },
  23: {
    questionId: 23,
    correctChoice: 1,
    estimationTip:
      '진실·거짓 퀴즈는 ‘모순쌍(B와 C)’을 먼저 찾으세요! B와 C 중 반드시 1명이 참이므로 나머지 A와 D는 자동으로 모두 거짓이 됩니다.',
    explanationLines: [
      '• B(“C가 작성”)와 C(“B의 말은 거짓”)는 모순 관계이므로 둘 중 정확히 1명만 참입니다.',
      '• 전체에서 참이 오직 1명이므로 A와 D의 진술은 모두 거짓이어야 합니다.',
      '• A(“내가 작성하지 않았다”)가 거짓 ⇒ 작성자는 **A**입니다.',
      '• 작성자가 A이면 B(“C 작성”)는 거짓, C(“B는 거짓”)는 **참**, D(“B 작성”)는 거짓으로 조건과 완벽히 일치합니다.',
    ],
  },
  24: {
    questionId: 24,
    correctChoice: 4,
    estimationTip:
      '법조문 계산 문제에서는 제3조 ‘중복 감면 제한(가장 높은 1개만 적용)’과 ‘온라인 할인 추가 적용 가능’의 예외 조항을 밑줄 치며 구분하세요.',
    explanationLines: [
      '① (O) 성인 10,000원 × (1 - 0.20) = 8,000원.',
      '② (O) K시(20%)와 국가유공자(50%) 중 높은 50%만 적용(5,000원) 후 온라인 10% 추가 할인 = 4,500원.',
      '③ (O) 청소년 6,000원 × (1 - 0.30) = 4,200원.',
      '④ (X) K시(20%)와 다자녀(30%)는 중복 합산할 수 없고 높은 30%만 적용하므로 10,000 × 0.7 = 7,000원입니다.',
      '⑤ (O) 단체 25% 감면(7,500원) 후 온라인 10% 추가 할인 = 6,750원.',
    ],
  },
  25: {
    questionId: 25,
    correctChoice: 3,
    estimationTip:
      '초일 불산입이므로 ‘접수일 + 10일’을 바로 구한 뒤, 그 날짜가 토·일·공휴일이면 다음 월요일(평일)로 밀어 주면 됩니다(5/6 + 10일 = 5/16 토 → 5/18 월).',
    explanationLines: [
      '① (O) 5/1 접수 → 5/2부터 10일째는 5/11(월) 평일이므로 그대로 만료됩니다.',
      '② (O) 만료 다음 날 5/12(화)부터 10일째는 5/21(목)입니다.',
      '③ (X) 5/6 접수 → 10일째인 5/16은 토요일이므로 제4조에 따라 다음 평일인 5월 18일(월)로 만료됩니다.',
      '④ (O) 제2조에 연장 사유를 지체 없이 문서로 통지해야 한다고 규정되어 있습니다.',
      '⑤ (O) 제3조에 제3자 관련 시 지체 없이 통지해야 한다고 규정되어 있습니다.',
    ],
  },
  26: {
    questionId: 26,
    correctChoice: 2,
    estimationTip:
      '확정 요일(수=기획, 금=법무)을 먼저 표에 박아 넣으면 연속 2칸이 남는 곳은 (월, 화)뿐이므로 `월=재무, 화=인사, 목=홍보`가 즉시 결정됩니다.',
    explanationLines: [
      '• (4) 수요일 = 기획, (5) 금요일 = 법무가 확정됩니다.',
      '• 남은 요일은 {월, 화}와 {목}이며, (2) 연속 배치 조건(재무→인사)이 들어갈 수 있는 자리는 **월=재무, 화=인사**뿐입니다.',
      '• 남은 목요일은 자동으로 **홍보**가 되며 (3) 홍보(목) < 법무(금) 조건도 충족합니다.',
    ],
  },
  27: {
    questionId: 27,
    correctChoice: 3,
    estimationTip:
      '확정 조건 (5) `정 선발`에서 출발해 대우를 연쇄 적용하세요: `정 선발` → (2) `병 탈락` → (4) `을 탈락` → 남은 3명(`갑, 정, 무`) 확정!',
    explanationLines: [
      '• (5)에 따라 **정**이 반드시 선발됩니다.',
      '• (2) `병 → ¬정`에 의해 **병**은 탈락합니다.',
      '• (4) `을 → 병`의 대우에 의해 병이 탈락하면 **을**도 탈락합니다.',
      '• 5명 중 을·병이 탈락하므로 정확히 3명을 채우려면 **갑, 정, 무**가 최종 선발되어야 하며 (1), (3) 조건도 모두 만족합니다.',
    ],
  },
  28: {
    questionId: 28,
    correctChoice: 2,
    estimationTip:
      '가장 저렴해 보이는 C물류(205,000원)는 소요시간 60시간(> 48시간) 조건 위배 함정입니다! 조건 탈락 업체를 먼저 지운 뒤 계산하세요.',
    explanationLines: [
      '• C물류는 총비용 205,000원이나 배송 소요시간이 60시간으로 ‘48시간 이내’ 조건을 위배해 탈락합니다.',
      '• A물류: 100,000 + (3,000×40) + 30,000 = 250,000원 (24시간·충족).',
      '• B물류: 60,000 + (4,000×40) + 20,000 = **240,000원** (36시간·충족·최저가).',
      '• D물류: 120,000 + (2,500×40) + 40,000 = 260,000원 (18시간·충족).',
    ],
  },
};

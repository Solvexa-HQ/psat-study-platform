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
};

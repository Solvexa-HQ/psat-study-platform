package com.solvexa.psat.repository;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.solvexa.psat.dto.PsatDtos.BookmarkItemDto;
import com.solvexa.psat.dto.PsatDtos.CanvasRestoreResponse;
import com.solvexa.psat.dto.PsatDtos.CategoryStatDto;
import com.solvexa.psat.dto.PsatDtos.QuestionAnswerRecord;
import com.solvexa.psat.dto.PsatDtos.QuestionDto;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/**
 * PostgreSQL(Supabase) JSONB 및 수직 분할 테이블 조회/저장 레포지토리
 */
@Repository
public class PsatRepository {

    private static final double TARGET_TIME_SEC = 150.0;
    private static final double WEAK_ACCURACY_THRESHOLD = 60.0;

    private static final Map<String, String> MATERIAL_LABELS = Map.of(
            "TABLE", "통계표형",
            "GRAPH", "그래프형",
            "REPORT_TABLE", "보고서+표 결합형",
            "PASSAGE", "제시문·논증형",
            "LEGAL_RULE", "법조문·규정형",
            "PUZZLE_CASE", "조건·퀴즈형"
    );

    private final NamedParameterJdbcTemplate jdbc;
    private final ObjectMapper objectMapper;

    public PsatRepository(NamedParameterJdbcTemplate jdbc, ObjectMapper objectMapper) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
    }

    /**
     * 전체 기출 문항 목록 조회 (question_answers 조인 금지 — 정답 사전 유출 차단)
     */
    public List<QuestionDto> findAllQuestionsWithoutAnswers() {
        String sql = """
                SELECT
                    q.id,
                    q.exam_year,
                    q.exam_type,
                    q.subject,
                    q.question_num,
                    q.material_type,
                    q.prompt,
                    q.report_title,
                    q.report_blocks::text AS report_blocks,
                    q.table_data::text AS table_data,
                    q.chart_data::text AS chart_data,
                    q.choices::text AS choices,
                    COALESCE(
                        string_agg(qct.calc_type_code, ',' ORDER BY qct.calc_type_code),
                        ''
                    ) AS calc_types
                FROM questions q
                LEFT JOIN question_calc_types qct ON q.id = qct.question_id
                GROUP BY q.id
                ORDER BY q.id ASC
                """;
        return jdbc.query(sql, (rs, rowNum) -> mapQuestion(rs));
    }

    public Optional<QuestionDto> findQuestionById(long questionId) {
        String sql = """
                SELECT
                    q.id,
                    q.exam_year,
                    q.exam_type,
                    q.subject,
                    q.question_num,
                    q.material_type,
                    q.prompt,
                    q.report_title,
                    q.report_blocks::text AS report_blocks,
                    q.table_data::text AS table_data,
                    q.chart_data::text AS chart_data,
                    q.choices::text AS choices,
                    COALESCE(
                        string_agg(qct.calc_type_code, ',' ORDER BY qct.calc_type_code),
                        ''
                    ) AS calc_types
                FROM questions q
                LEFT JOIN question_calc_types qct ON q.id = qct.question_id
                WHERE q.id = :id
                GROUP BY q.id
                """;
        List<QuestionDto> list = jdbc.query(
                sql,
                Map.of("id", questionId),
                (rs, rowNum) -> mapQuestion(rs)
        );
        return list.stream().findFirst();
    }

    /**
     * 서버 측 채점 전용: 수직 분할된 question_answers 테이블에서 정답·해설 조회
     */
    public Optional<QuestionAnswerRecord> findAnswerByQuestionId(long questionId) {
        String sql = """
                SELECT
                    question_id,
                    correct_choice,
                    estimation_tip,
                    explanation_lines::text AS explanation_lines
                FROM question_answers
                WHERE question_id = :questionId
                """;
        List<QuestionAnswerRecord> list = jdbc.query(
                sql,
                Map.of("questionId", questionId),
                (rs, rowNum) -> new QuestionAnswerRecord(
                        rs.getLong("question_id"),
                        rs.getInt("correct_choice"),
                        rs.getString("estimation_tip"),
                        parseJson(rs.getString("explanation_lines"))
                )
        );
        return list.stream().findFirst();
    }

    /**
     * 경량 풀이 행동 로그 저장 (solve_logs)
     */
    public OffsetDateTime insertSolveLog(
            UUID logId,
            UUID userId,
            long questionId,
            Integer selectedChoice,
            boolean isCorrect,
            int timeSpentSec,
            int changeCount,
            String choiceEventsJson,
            boolean usedCanvas,
            int strokeCount
    ) {
        String sql = """
                INSERT INTO solve_logs (
                    id, user_id, question_id, selected_choice, is_correct,
                    time_spent_sec, change_count, choice_events, used_canvas, stroke_count
                ) VALUES (
                    :id, :userId, :questionId, :selectedChoice, :isCorrect,
                    :timeSpentSec, :changeCount, CAST(:choiceEvents AS jsonb), :usedCanvas, :strokeCount
                )
                RETURNING solved_at
                """;
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("id", logId)
                .addValue("userId", userId)
                .addValue("questionId", questionId)
                .addValue("selectedChoice", selectedChoice)
                .addValue("isCorrect", isCorrect)
                .addValue("timeSpentSec", timeSpentSec)
                .addValue("changeCount", changeCount)
                .addValue("choiceEvents", choiceEventsJson)
                .addValue("usedCanvas", usedCanvas)
                .addValue("strokeCount", strokeCount);

        return jdbc.queryForObject(sql, params, OffsetDateTime.class);
    }

    /**
     * 대용량 필기 스트로크 수직 분할 저장 (solve_canvases 1:1)
     */
    public void insertSolveCanvas(
            UUID logId,
            String passageStrokesJson,
            String scratchpadStrokesJson,
            String scratchpadNote
    ) {
        String sql = """
                INSERT INTO solve_canvases (
                    log_id, passage_strokes, scratchpad_strokes, scratchpad_note
                ) VALUES (
                    :logId,
                    CAST(:passageStrokes AS jsonb),
                    CAST(:scratchpadStrokes AS jsonb),
                    :scratchpadNote
                )
                """;
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("logId", logId)
                .addValue("passageStrokes", passageStrokesJson)
                .addValue("scratchpadStrokes", scratchpadStrokesJson)
                .addValue("scratchpadNote", scratchpadNote != null ? scratchpadNote : "");

        jdbc.update(sql, params);
    }

    public Optional<CanvasRestoreResponse> findCanvasByLogId(UUID logId) {
        String sql = """
                SELECT
                    log_id,
                    passage_strokes::text AS passage_strokes,
                    scratchpad_strokes::text AS scratchpad_strokes,
                    scratchpad_note,
                    updated_at
                FROM solve_canvases
                WHERE log_id = :logId
                """;
        List<CanvasRestoreResponse> list = jdbc.query(
                sql,
                Map.of("logId", logId),
                (rs, rowNum) -> new CanvasRestoreResponse(
                        rs.getObject("log_id", UUID.class),
                        parseJson(rs.getString("passage_strokes")),
                        parseJson(rs.getString("scratchpad_strokes")),
                        rs.getString("scratchpad_note"),
                        rs.getObject("updated_at", OffsetDateTime.class)
                )
        );
        return list.stream().findFirst();
    }

    /**
     * 자료 유형별(통계표/그래프/보고서) 약점 집계 — 대용량 solve_canvases 미참조로 고속 집계
     */
    public List<CategoryStatDto> aggregateByMaterialType(UUID userId) {
        String sql = """
                SELECT
                    q.material_type AS code,
                    COUNT(*) AS attempts,
                    SUM(CASE WHEN l.is_correct THEN 1 ELSE 0 END) AS correct_count,
                    AVG(l.time_spent_sec)::double precision AS avg_time_sec
                FROM solve_logs l
                INNER JOIN questions q ON l.question_id = q.id
                WHERE l.user_id = :userId
                GROUP BY q.material_type
                ORDER BY attempts DESC
                """;
        return jdbc.query(sql, Map.of("userId", userId), (rs, rowNum) -> {
            String code = rs.getString("code");
            long attempts = rs.getLong("attempts");
            long correct = rs.getLong("correct_count");
            double avgTime = round1(rs.getDouble("avg_time_sec"));
            double accuracy = attempts > 0 ? round1((correct * 100.0) / attempts) : 0.0;
            boolean weak = avgTime > TARGET_TIME_SEC && accuracy < WEAK_ACCURACY_THRESHOLD;
            return new CategoryStatDto(
                    code,
                    MATERIAL_LABELS.getOrDefault(code, code),
                    attempts,
                    correct,
                    accuracy,
                    avgTime,
                    weak
            );
        });
    }

    /**
     * 계산 유형별(N:M 태그) 약점 집계
     */
    public List<CategoryStatDto> aggregateByCalcType(UUID userId) {
        String sql = """
                SELECT
                    ct.code AS code,
                    ct.display_name AS label,
                    COUNT(*) AS attempts,
                    SUM(CASE WHEN l.is_correct THEN 1 ELSE 0 END) AS correct_count,
                    AVG(l.time_spent_sec)::double precision AS avg_time_sec
                FROM solve_logs l
                INNER JOIN question_calc_types qct ON l.question_id = qct.question_id
                INNER JOIN calc_types ct ON qct.calc_type_code = ct.code
                WHERE l.user_id = :userId
                GROUP BY ct.code, ct.display_name
                ORDER BY accuracy_sort ASC, avg_time_sec DESC
                """;
        // PostgreSQL ORDER BY 별칭 호환을 위해 직접 계산식으로 정렬
        String safeSql = sql.replace(
                "ORDER BY accuracy_sort ASC, avg_time_sec DESC",
                "ORDER BY (SUM(CASE WHEN l.is_correct THEN 1 ELSE 0 END)::double precision / COUNT(*)) ASC, AVG(l.time_spent_sec) DESC"
        );
        return jdbc.query(safeSql, Map.of("userId", userId), (rs, rowNum) -> {
            long attempts = rs.getLong("attempts");
            long correct = rs.getLong("correct_count");
            double avgTime = round1(rs.getDouble("avg_time_sec"));
            double accuracy = attempts > 0 ? round1((correct * 100.0) / attempts) : 0.0;
            boolean weak = avgTime > TARGET_TIME_SEC && accuracy < WEAK_ACCURACY_THRESHOLD;
            return new CategoryStatDto(
                    rs.getString("code"),
                    rs.getString("label"),
                    attempts,
                    correct,
                    accuracy,
                    avgTime,
                    weak
            );
        });
    }

    public OverallMetrics fetchOverallMetrics(UUID userId) {
        String sql = """
                SELECT
                    COUNT(*) AS total_attempts,
                    COALESCE(SUM(CASE WHEN is_correct THEN 1 ELSE 0 END), 0) AS total_correct,
                    COALESCE(AVG(time_spent_sec), 0)::double precision AS avg_time_sec
                FROM solve_logs
                WHERE user_id = :userId
                """;
        return jdbc.queryForObject(sql, Map.of("userId", userId), (rs, rowNum) -> {
            long total = rs.getLong("total_attempts");
            long correct = rs.getLong("total_correct");
            double avgTime = round1(rs.getDouble("avg_time_sec"));
            double accuracy = total > 0 ? round1((correct * 100.0) / total) : 0.0;
            return new OverallMetrics(total, correct, accuracy, avgTime);
        });
    }

    /**
     * 에빙하우스 망각곡선 복습 큐 전체 조회 (다음 복습 예정일 오름차순)
     */
    public List<BookmarkItemDto> findBookmarksByUserId(UUID userId) {
        String sql = """
                SELECT
                    b.id,
                    b.question_id,
                    q.exam_year,
                    q.exam_type,
                    q.subject,
                    q.question_num,
                    q.material_type,
                    q.prompt,
                    b.memo,
                    b.review_stage,
                    b.next_review_date
                FROM user_bookmarks b
                INNER JOIN questions q ON b.question_id = q.id
                WHERE b.user_id = :userId
                ORDER BY b.next_review_date ASC, b.created_at DESC
                """;
        LocalDate today = LocalDate.now();
        return jdbc.query(sql, Map.of("userId", userId), (rs, rowNum) -> {
            LocalDate nextDate = rs.getObject("next_review_date", LocalDate.class);
            return new BookmarkItemDto(
                    rs.getObject("id", UUID.class),
                    rs.getLong("question_id"),
                    rs.getInt("exam_year"),
                    rs.getString("exam_type"),
                    rs.getString("subject"),
                    rs.getInt("question_num"),
                    rs.getString("material_type"),
                    rs.getString("prompt"),
                    rs.getString("memo"),
                    rs.getInt("review_stage"),
                    nextDate,
                    nextDate != null && !nextDate.isAfter(today)
            );
        });
    }

    public Optional<Integer> findBookmarkStage(UUID userId, long questionId) {
        String sql = """
                SELECT review_stage
                FROM user_bookmarks
                WHERE user_id = :userId AND question_id = :questionId
                """;
        List<Integer> stages = jdbc.query(
                sql,
                Map.of("userId", userId, "questionId", questionId),
                (rs, rowNum) -> rs.getInt("review_stage")
        );
        return stages.stream().findFirst();
    }

    public void upsertBookmark(UUID userId, long questionId, String memo, int reviewStage, LocalDate nextReviewDate) {
        String sql = """
                INSERT INTO user_bookmarks (user_id, question_id, memo, review_stage, next_review_date)
                VALUES (:userId, :questionId, :memo, :reviewStage, :nextReviewDate)
                ON CONFLICT (user_id, question_id) DO UPDATE SET
                    memo = EXCLUDED.memo,
                    review_stage = EXCLUDED.review_stage,
                    next_review_date = EXCLUDED.next_review_date
                """;
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("userId", userId)
                .addValue("questionId", questionId)
                .addValue("memo", memo != null ? memo : "")
                .addValue("reviewStage", reviewStage)
                .addValue("nextReviewDate", nextReviewDate);
        jdbc.update(sql, params);
    }

    public int updateBookmarkReviewStage(UUID userId, long questionId, int nextStage, LocalDate nextReviewDate) {
        String sql = """
                UPDATE user_bookmarks
                SET review_stage = :nextStage,
                    next_review_date = :nextReviewDate
                WHERE user_id = :userId AND question_id = :questionId
                """;
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("userId", userId)
                .addValue("questionId", questionId)
                .addValue("nextStage", nextStage)
                .addValue("nextReviewDate", nextReviewDate);
        return jdbc.update(sql, params);
    }

    public void deleteBookmark(UUID userId, long questionId) {
        String sql = """
                DELETE FROM user_bookmarks
                WHERE user_id = :userId AND question_id = :questionId
                """;
        jdbc.update(sql, Map.of("userId", userId, "questionId", questionId));
    }

    public record OverallMetrics(
            long totalAttempts,
            long totalCorrect,
            double accuracyPct,
            double avgTimeSec
    ) {}

    private QuestionDto mapQuestion(ResultSet rs) throws SQLException {
        String calcCsv = rs.getString("calc_types");
        List<String> calcTypes = (calcCsv == null || calcCsv.isBlank())
                ? Collections.emptyList()
                : Arrays.stream(calcCsv.split(",")).toList();

        return new QuestionDto(
                rs.getLong("id"),
                rs.getInt("exam_year"),
                rs.getString("exam_type"),
                rs.getString("subject"),
                rs.getInt("question_num"),
                rs.getString("material_type"),
                calcTypes,
                rs.getString("prompt"),
                rs.getString("report_title"),
                parseJson(rs.getString("report_blocks")),
                parseJson(rs.getString("table_data")),
                parseJson(rs.getString("chart_data")),
                parseJson(rs.getString("choices"))
        );
    }

    private JsonNode parseJson(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return objectMapper.readTree(raw);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("JSONB 컬럼 역직렬화에 실패했습니다.", e);
        }
    }

    private static double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}

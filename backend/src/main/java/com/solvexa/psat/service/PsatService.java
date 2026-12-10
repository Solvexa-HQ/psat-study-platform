package com.solvexa.psat.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.solvexa.psat.dto.PsatDtos.AttemptGradeResponse;
import com.solvexa.psat.dto.PsatDtos.AttemptSubmitRequest;
import com.solvexa.psat.dto.PsatDtos.CanvasRestoreResponse;
import com.solvexa.psat.dto.PsatDtos.QuestionAnswerRecord;
import com.solvexa.psat.dto.PsatDtos.QuestionDto;
import com.solvexa.psat.dto.PsatDtos.WeaknessSummaryResponse;
import com.solvexa.psat.repository.PsatRepository;
import com.solvexa.psat.repository.PsatRepository.OverallMetrics;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * PSAT 문항 조회, 서버 측 채점, 필기 수직 분할 저장 및 약점 진단 집계 서비스
 */
@Service
public class PsatService {

    // 1GB RAM EC2 메모리 보호를 위한 단일 필기 페이로드 상한 (512KB)
    private static final int MAX_CANVAS_BYTES = 512 * 1024;

    private final PsatRepository repository;
    private final ObjectMapper objectMapper;
    private final UUID defaultDemoUserId;

    public PsatService(
            PsatRepository repository,
            ObjectMapper objectMapper,
            @Value("${psat.demo-user-id}") String demoUserId
    ) {
        this.repository = repository;
        this.objectMapper = objectMapper;
        this.defaultDemoUserId = UUID.fromString(demoUserId);
    }

    @Transactional(readOnly = true)
    public List<QuestionDto> getAllQuestions() {
        return repository.findAllQuestionsWithoutAnswers();
    }

    @Transactional(readOnly = true)
    public QuestionDto getQuestion(long questionId) {
        return repository.findQuestionById(questionId)
                .orElseThrow(() -> new NoSuchElementException("문항을 찾을 수 없습니다: id=" + questionId));
    }

    /**
     * 서버 측 채점 수행 및 행동 로그(solve_logs) + 필기 Blob(solve_canvases) 트랜잭션 저장
     */
    @Transactional
    public AttemptGradeResponse submitAttempt(AttemptSubmitRequest req) {
        QuestionAnswerRecord answer = repository.findAnswerByQuestionId(req.questionId())
                .orElseThrow(() -> new NoSuchElementException("정답 데이터를 찾을 수 없습니다: questionId=" + req.questionId()));

        UUID effectiveUserId = req.userId() != null ? req.userId() : defaultDemoUserId;
        UUID logId = UUID.randomUUID();

        boolean isCorrect = Objects.equals(req.selectedChoice(), answer.correctChoice());
        int eventSize = req.choiceEvents() != null ? req.choiceEvents().size() : 0;
        int changeCount = Math.max(0, eventSize - 1);

        int passageStrokesCount = countJsonArray(req.passageStrokes());
        int scratchpadStrokesCount = countJsonArray(req.scratchpadStrokes());
        int totalStrokes = passageStrokesCount + scratchpadStrokesCount;
        boolean usedCanvas = totalStrokes > 0;

        String choiceEventsJson = toJsonOrDefault(
                req.choiceEvents() != null ? req.choiceEvents() : Collections.emptyList(),
                "[]"
        );
        String passageJson = toJsonOrDefault(req.passageStrokes(), "[]");
        String scratchpadJson = toJsonOrDefault(req.scratchpadStrokes(), "[]");

        int totalCanvasBytes = passageJson.getBytes(StandardCharsets.UTF_8).length
                + scratchpadJson.getBytes(StandardCharsets.UTF_8).length;
        if (totalCanvasBytes > MAX_CANVAS_BYTES) {
            throw new IllegalArgumentException("필기 데이터 크기가 허용 상한(512KB)을 초과했습니다.");
        }

        OffsetDateTime solvedAt = repository.insertSolveLog(
                logId,
                effectiveUserId,
                req.questionId(),
                req.selectedChoice(),
                isCorrect,
                req.timeSpentSec(),
                changeCount,
                choiceEventsJson,
                usedCanvas,
                totalStrokes
        );

        boolean hasNote = req.scratchpadNote() != null && !req.scratchpadNote().isBlank();
        if (usedCanvas || hasNote) {
            repository.insertSolveCanvas(logId, passageJson, scratchpadJson, req.scratchpadNote());
        }

        return new AttemptGradeResponse(
                logId,
                req.questionId(),
                req.selectedChoice(),
                answer.correctChoice(),
                isCorrect,
                answer.estimationTip(),
                answer.explanationLines(),
                req.timeSpentSec(),
                changeCount,
                totalStrokes,
                solvedAt
        );
    }

    @Transactional(readOnly = true)
    public CanvasRestoreResponse getCanvas(UUID logId) {
        return repository.findCanvasByLogId(logId)
                .orElseThrow(() -> new NoSuchElementException("저장된 필기 데이터를 찾을 수 없습니다: logId=" + logId));
    }

    @Transactional(readOnly = true)
    public WeaknessSummaryResponse getWeaknessSummary(UUID userId) {
        UUID effectiveUserId = userId != null ? userId : defaultDemoUserId;
        OverallMetrics overall = repository.fetchOverallMetrics(effectiveUserId);
        return new WeaknessSummaryResponse(
                effectiveUserId,
                overall.totalAttempts(),
                overall.totalCorrect(),
                overall.accuracyPct(),
                overall.avgTimeSec(),
                repository.aggregateByMaterialType(effectiveUserId),
                repository.aggregateByCalcType(effectiveUserId)
        );
    }

    private int countJsonArray(JsonNode node) {
        return (node != null && node.isArray()) ? node.size() : 0;
    }

    private String toJsonOrDefault(Object value, String defaultJson) {
        if (value == null) return defaultJson;
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("요청 JSON 직렬화에 실패했습니다.", e);
        }
    }
}

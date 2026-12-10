package com.solvexa.psat.dto;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * PSAT 백엔드 API 요청/응답 DTO 레코드 모음
 */
public final class PsatDtos {

    private PsatDtos() {}

    /** 문항 본문 응답 (정답·해설 미포함) */
    public record QuestionDto(
            long id,
            int examYear,
            String examType,
            String subject,
            int questionNum,
            String materialType,
            List<String> calcTypes,
            String prompt,
            String reportTitle,
            JsonNode reportBlocks,
            JsonNode tableData,
            JsonNode chartData,
            JsonNode choices
    ) {}

    /** 백엔드 내부 채점용 정답·해설 레코드 (외부 노출 금지) */
    public record QuestionAnswerRecord(
            long questionId,
            int correctChoice,
            String estimationTip,
            JsonNode explanationLines
    ) {}

    public record ChoiceEventDto(
            @NotNull @Min(1) @Max(5) Integer choice,
            @NotNull @Min(0) @Max(7200) Integer atSec
    ) {}

    /** 풀이 제출 및 서버 채점 요청 DTO */
    public record AttemptSubmitRequest(
            UUID userId,
            @NotNull Long questionId,
            @Min(1) @Max(5) Integer selectedChoice,
            @NotNull @Min(0) @Max(7200) Integer timeSpentSec,
            @Valid @Size(max = 200) List<ChoiceEventDto> choiceEvents,
            JsonNode passageStrokes,
            JsonNode scratchpadStrokes,
            @Size(max = 4000) String scratchpadNote
    ) {}

    /** 서버 측 채점 및 정답·해설 반환 DTO */
    public record AttemptGradeResponse(
            UUID logId,
            long questionId,
            Integer selectedChoice,
            int correctChoice,
            boolean isCorrect,
            String estimationTip,
            JsonNode explanationLines,
            int timeSpentSec,
            int changeCount,
            int strokeCount,
            OffsetDateTime solvedAt
    ) {}

    /** 복습용 수직 분할 필기 복원 응답 DTO */
    public record CanvasRestoreResponse(
            UUID logId,
            JsonNode passageStrokes,
            JsonNode scratchpadStrokes,
            String scratchpadNote,
            OffsetDateTime updatedAt
    ) {}

    /** 유형별(자료 유형 / 계산 유형) 약점 집계 항목 */
    public record CategoryStatDto(
            String code,
            String label,
            long attempts,
            long correctCount,
            double accuracyPct,
            double avgTimeSec,
            boolean isWeak
    ) {}

    /** 약점 진단 대시보드 집계 응답 DTO */
    public record WeaknessSummaryResponse(
            UUID userId,
            long totalAttempts,
            long totalCorrect,
            double overallAccuracyPct,
            double overallAvgTimeSec,
            List<CategoryStatDto> byMaterialType,
            List<CategoryStatDto> byCalcType
    ) {}

    /** 에빙하우스 망각곡선 복습 큐 저장/수정 요청 DTO */
    public record BookmarkUpsertRequest(
            UUID userId,
            @NotNull Long questionId,
            @Size(max = 500) String memo
    ) {}

    /** 에빙하우스 복습 완료 결과 기록 요청 DTO */
    public record BookmarkReviewRequest(
            UUID userId,
            boolean remembered
    ) {}

    /** 에빙하우스 복습 큐 항목 응답 DTO */
    public record BookmarkItemDto(
            UUID id,
            long questionId,
            int examYear,
            String examType,
            String subject,
            int questionNum,
            String materialType,
            String prompt,
            String memo,
            int reviewStage,
            LocalDate nextReviewDate,
            boolean dueToday
    ) {}

    public record ApiErrorResponse(
            int status,
            String error,
            String message,
            OffsetDateTime timestamp
    ) {}
}

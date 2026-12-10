package com.solvexa.psat.controller;

import com.solvexa.psat.dto.PsatDtos.AttemptGradeResponse;
import com.solvexa.psat.dto.PsatDtos.AttemptSubmitRequest;
import com.solvexa.psat.dto.PsatDtos.BookmarkItemDto;
import com.solvexa.psat.dto.PsatDtos.BookmarkReviewRequest;
import com.solvexa.psat.dto.PsatDtos.BookmarkUpsertRequest;
import com.solvexa.psat.dto.PsatDtos.CanvasRestoreResponse;
import com.solvexa.psat.dto.PsatDtos.QuestionDto;
import com.solvexa.psat.dto.PsatDtos.WeaknessSummaryResponse;
import com.solvexa.psat.service.PsatService;
import jakarta.validation.Valid;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * PSAT 자료해석 REST API 컨트롤러
 */
@RestController
@RequestMapping("/api")
public class PsatController {

    private final PsatService psatService;

    public PsatController(PsatService psatService) {
        this.psatService = psatService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "psat-study-backend",
                "timestamp", OffsetDateTime.now()
        );
    }

    /** 기출 문항 목록 조회 (정답 미포함) */
    @GetMapping("/questions")
    public List<QuestionDto> listQuestions() {
        return psatService.getAllQuestions();
    }

    /** 단일 기출 문항 조회 (정답 미포함) */
    @GetMapping("/questions/{id}")
    public QuestionDto getQuestion(@PathVariable long id) {
        return psatService.getQuestion(id);
    }

    /** 풀이 제출 -> 서버 측 채점 -> 행동 로그·필기 저장 후 정답·해설 반환 */
    @PostMapping("/attempts")
    @ResponseStatus(HttpStatus.CREATED)
    public AttemptGradeResponse submitAttempt(@Valid @RequestBody AttemptSubmitRequest request) {
        return psatService.submitAttempt(request);
    }

    /** 과거 풀이 기록의 수직 분할 필기 스트로크 복원 조회 */
    @GetMapping("/attempts/{logId}/canvas")
    public CanvasRestoreResponse getCanvas(@PathVariable UUID logId) {
        return psatService.getCanvas(logId);
    }

    /** 자료 유형별·계산 유형별 약점 진단 집계 API */
    @GetMapping("/analytics/weakness")
    public WeaknessSummaryResponse getWeaknessAnalytics(
            @RequestParam(required = false) UUID userId
    ) {
        return psatService.getWeaknessSummary(userId);
    }

    /** 에빙하우스 오답 복습 큐 목록 조회 */
    @GetMapping("/bookmarks")
    public List<BookmarkItemDto> listBookmarks(
            @RequestParam(required = false) UUID userId
    ) {
        return psatService.getBookmarks(userId);
    }

    /** 오답 복습 큐 등록 또는 메모 갱신 */
    @PostMapping("/bookmarks")
    @ResponseStatus(HttpStatus.CREATED)
    public List<BookmarkItemDto> upsertBookmark(
            @Valid @RequestBody BookmarkUpsertRequest request
    ) {
        return psatService.upsertBookmark(request);
    }

    /** 에빙하우스 복습 완료 처리 (1 -> 3 -> 7 -> 14 -> 30일 단계 진행) */
    @PostMapping("/bookmarks/{questionId}/review")
    public List<BookmarkItemDto> reviewBookmark(
            @PathVariable long questionId,
            @RequestBody(required = false) BookmarkReviewRequest request
    ) {
        return psatService.advanceBookmarkReview(questionId, request);
    }

    /** 오답 복습 큐에서 제거 */
    @DeleteMapping("/bookmarks/{questionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBookmark(
            @PathVariable long questionId,
            @RequestParam(required = false) UUID userId
    ) {
        psatService.deleteBookmark(questionId, userId);
    }
}

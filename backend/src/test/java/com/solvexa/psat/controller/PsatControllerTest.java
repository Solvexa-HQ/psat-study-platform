package com.solvexa.psat.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.solvexa.psat.dto.PsatDtos.AttemptGradeResponse;
import com.solvexa.psat.dto.PsatDtos.BookmarkItemDto;
import com.solvexa.psat.service.PsatService;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(PsatController.class)
class PsatControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private PsatService psatService;

    @Test
    void healthEndpointReturnsUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("psat-study-backend"));
    }

    @Test
    void submitAttemptReturnsServerGradedResult() throws Exception {
        UUID logId = UUID.randomUUID();
        AttemptGradeResponse mocked = new AttemptGradeResponse(
                logId,
                1L,
                4,
                4,
                true,
                "비중 변화만으로 증가율 대소를 빠르게 판별할 수 있습니다.",
                objectMapper.valueToTree(List.of("④ (X) 영남권이 가장 낮습니다.")),
                98,
                1,
                12,
                OffsetDateTime.now()
        );
        when(psatService.submitAttempt(any())).thenReturn(mocked);

        String payload = """
                {
                  "questionId": 1,
                  "selectedChoice": 4,
                  "timeSpentSec": 98,
                  "choiceEvents": [
                    {"choice": 2, "atSec": 40},
                    {"choice": 4, "atSec": 85}
                  ],
                  "passageStrokes": [],
                  "scratchpadStrokes": [],
                  "scratchpadNote": "영남권 비중 -2%p"
                }
                """;

        mockMvc.perform(post("/api/attempts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.isCorrect").value(true))
                .andExpect(jsonPath("$.correctChoice").value(4))
                .andExpect(jsonPath("$.strokeCount").value(12));
    }

    @Test
    void submitAttemptRejectsInvalidChoice() throws Exception {
        String invalidPayload = """
                {
                  "questionId": 1,
                  "selectedChoice": 9,
                  "timeSpentSec": 50
                }
                """;

        mockMvc.perform(post("/api/attempts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("BAD_REQUEST"));
    }

    @Test
    void bookmarksEndpointReturnsReviewQueue() throws Exception {
        BookmarkItemDto item = new BookmarkItemDto(
                UUID.randomUUID(),
                1L,
                2026,
                "7급",
                "DATA_INTERP",
                1,
                "TABLE",
                "K-콘텐츠 해외 수출액 현황",
                "비중 변화로 증가율 비교하기",
                3,
                LocalDate.now(),
                true
        );
        when(psatService.getBookmarks(any())).thenReturn(List.of(item));

        mockMvc.perform(get("/api/bookmarks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].questionId").value(1))
                .andExpect(jsonPath("$[0].reviewStage").value(3))
                .andExpect(jsonPath("$[0].dueToday").value(true));
    }
}

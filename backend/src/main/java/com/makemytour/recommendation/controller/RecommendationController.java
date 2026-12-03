package com.makemytour.recommendation.controller;

import com.makemytour.recommendation.dto.RecommendationDtos.RecommendationsResponseDto;
import com.makemytour.recommendation.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    @GetMapping
    public ResponseEntity<RecommendationsResponseDto> getRecommendations() {
        return ResponseEntity.ok(recommendationService.getGeneralRecommendations());
    }
}

package com.department.management.controller;

import com.department.management.dto.ApiResponse;
import com.department.management.dto.SituationResponse;
import com.department.management.service.SituationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 态势显示控制器
 */
@RestController
@RequestMapping("/api/situation")
@RequiredArgsConstructor
public class SituationController {

    private final SituationService situationService;

    @GetMapping("/today")
    public ResponseEntity<ApiResponse<SituationResponse>> getTodaySituation() {
        SituationResponse response = situationService.getTodaySituation();
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
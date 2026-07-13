package com.ldi.eventms.dashboard.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.dashboard.dto.DashboardMetricsDTO;
import com.ldi.eventms.dashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/metrics")
    @PreAuthorize("hasAuthority('ANALYTICS_READ')")
    public ResponseEntity<ApiResponse<DashboardMetricsDTO>> getMetrics() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getMetrics()));
    }
}

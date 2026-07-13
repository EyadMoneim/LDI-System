package com.ldi.eventms.scan.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.scan.dto.ScanRequest;
import com.ldi.eventms.scan.dto.ScanResponse;
import com.ldi.eventms.scan.service.ReportExportService;
import com.ldi.eventms.scan.service.ScanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/scan")
@RequiredArgsConstructor
public class ScanController {

    private final ScanService scanService;
    private final ReportExportService reportExportService;

    @PostMapping
    @PreAuthorize("hasAuthority('SCAN_WRITE')")
    public ResponseEntity<ApiResponse<ScanResponse>> processScan(@Valid @RequestBody ScanRequest request) {
        ScanResponse response = scanService.processScan(request);
        return ResponseEntity.ok(ApiResponse.success(response.getMessage(), response));
    }

    @GetMapping("/history/{context}")
    @PreAuthorize("hasAuthority('SCAN_READ') or hasAuthority('MANAGE_MEALS')")
    public ResponseEntity<ApiResponse<java.util.List<com.ldi.eventms.scan.dto.ScanRecordDTO>>> getHistory(@PathVariable String context) {
        return ResponseEntity.ok(ApiResponse.success(scanService.getHistoryByContext(context)));
    }

    @GetMapping("/stats/{context}")
    @PreAuthorize("hasAuthority('SCAN_READ') or hasAuthority('SCAN_WRITE')")
    public ResponseEntity<ApiResponse<java.util.Map<String, Object>>> getStats(@PathVariable String context) {
        return ResponseEntity.ok(ApiResponse.success(scanService.getStatsByContext(context)));
    }

    @GetMapping("/recent")
    @PreAuthorize("hasAuthority('SCAN_READ') or hasAuthority('ANALYTICS_READ')")
    public ResponseEntity<ApiResponse<java.util.List<com.ldi.eventms.scan.dto.DashboardUpdateEvent>>> getRecentScans() {
        return ResponseEntity.ok(ApiResponse.success(scanService.getRecentEvents()));
    }

    @GetMapping("/export/report")
    @PreAuthorize("hasAuthority('ANALYTICS_READ')")
    public ResponseEntity<byte[]> exportReport() {
        byte[] excelFile = reportExportService.exportReportToExcel();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDispositionFormData("attachment", "event_report.xlsx");
        return ResponseEntity.ok().headers(headers).body(excelFile);
    }
}

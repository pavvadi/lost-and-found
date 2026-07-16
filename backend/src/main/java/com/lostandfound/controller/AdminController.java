package com.lostandfound.controller;

import com.lostandfound.dto.DashboardStatsResponse;
import com.lostandfound.dto.UserDto;
import com.lostandfound.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ROLE_ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @Autowired
    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN', 'ROLE_USER')") // Allow users to fetch stats for their dashboards too
    public ResponseEntity<DashboardStatsResponse> getDashboardStats(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(adminService.getDashboardStats(principal.getName()));
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<UserDto> updateUserStatus(
            @PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(adminService.updateUserStatus(id, status));
    }

    @PutMapping("/verify-item/{type}/{id}")
    public ResponseEntity<Map<String, String>> verifyItem(
            @PathVariable String type, @PathVariable Long id, @RequestParam String status) {
        adminService.verifyItem(type, id, status);
        return ResponseEntity.ok(Map.of("message", "Item verified successfully"));
    }

    @GetMapping("/reports/pdf")
    public ResponseEntity<InputStreamResource> exportPdf() {
        ByteArrayInputStream bis = adminService.getPdfReport();
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=lost_and_found_report.pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(bis));
    }

    @GetMapping("/reports/csv")
    public ResponseEntity<String> exportCsv() {
        String csv = adminService.getCsvReport();
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=lost_and_found_report.csv");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }
}

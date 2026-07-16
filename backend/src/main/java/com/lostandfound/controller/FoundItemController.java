package com.lostandfound.controller;

import com.lostandfound.dto.FoundItemRequest;
import com.lostandfound.dto.FoundItemResponse;
import com.lostandfound.service.FoundItemService;
import com.lostandfound.util.QrCodeGenerator;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/found-items")
public class FoundItemController {

    private final FoundItemService foundItemService;

    @Autowired
    public FoundItemController(FoundItemService foundItemService) {
        this.foundItemService = foundItemService;
    }

    @PostMapping
    public ResponseEntity<FoundItemResponse> reportFoundItem(Principal principal, @Valid @RequestBody FoundItemRequest request) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(foundItemService.reportFoundItem(principal.getName(), request));
    }

    @GetMapping
    public ResponseEntity<Page<FoundItemResponse>> searchFoundItems(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String color,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort) {

        String[] sortParams = sort.split(",");
        Sort sortObj = Sort.by(Sort.Direction.fromString(sortParams[1]), sortParams[0]);
        Pageable pageable = PageRequest.of(page, size, sortObj);

        return ResponseEntity.ok(foundItemService.searchFoundItems(name, categoryId, brand, color, location, date, status, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FoundItemResponse> getFoundItemById(@PathVariable Long id) {
        return ResponseEntity.ok(foundItemService.getFoundItemById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FoundItemResponse> updateFoundItem(
            @PathVariable Long id, Principal principal, @Valid @RequestBody FoundItemRequest request) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(foundItemService.updateFoundItem(id, principal.getName(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteFoundItem(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        foundItemService.deleteFoundItem(id, principal.getName());
        return ResponseEntity.ok(Map.of("message", "Found item report deleted successfully"));
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<FoundItemResponse> markAsReturned(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(foundItemService.markAsReturned(id, principal.getName()));
    }

    @GetMapping("/my-reports")
    public ResponseEntity<List<FoundItemResponse>> getMyFoundReports(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(foundItemService.getMyFoundReports(principal.getName()));
    }

    @GetMapping("/{id}/qr")
    public ResponseEntity<Map<String, String>> getQrCode(@PathVariable Long id) {
        String detailUrl = "http://localhost:5173/found-item/" + id;
        String qrBase64 = QrCodeGenerator.generateQrCodeBase64(detailUrl, 250, 250);
        return ResponseEntity.ok(Map.of("qrCode", "data:image/png;base64," + qrBase64));
    }
}

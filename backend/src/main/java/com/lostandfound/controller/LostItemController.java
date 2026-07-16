package com.lostandfound.controller;

import com.lostandfound.dto.LostItemRequest;
import com.lostandfound.dto.LostItemResponse;
import com.lostandfound.service.LostItemService;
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
@RequestMapping("/api/lost-items")
public class LostItemController {

    private final LostItemService lostItemService;

    @Autowired
    public LostItemController(LostItemService lostItemService) {
        this.lostItemService = lostItemService;
    }

    @PostMapping
    public ResponseEntity<LostItemResponse> reportLostItem(Principal principal, @Valid @RequestBody LostItemRequest request) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(lostItemService.reportLostItem(principal.getName(), request));
    }

    @GetMapping
    public ResponseEntity<Page<LostItemResponse>> searchLostItems(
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

        return ResponseEntity.ok(lostItemService.searchLostItems(name, categoryId, brand, color, location, date, status, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<LostItemResponse> getLostItemById(@PathVariable Long id) {
        return ResponseEntity.ok(lostItemService.getLostItemById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LostItemResponse> updateLostItem(
            @PathVariable Long id, Principal principal, @Valid @RequestBody LostItemRequest request) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(lostItemService.updateLostItem(id, principal.getName(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteLostItem(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        lostItemService.deleteLostItem(id, principal.getName());
        return ResponseEntity.ok(Map.of("message", "Lost item report deleted successfully"));
    }

    @PutMapping("/{id}/recover")
    public ResponseEntity<LostItemResponse> markAsRecovered(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(lostItemService.markAsRecovered(id, principal.getName()));
    }

    @GetMapping("/my-reports")
    public ResponseEntity<List<LostItemResponse>> getMyLostReports(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(lostItemService.getMyLostReports(principal.getName()));
    }

    @GetMapping("/{id}/suggestions")
    public ResponseEntity<List<LostItemResponse>> getMatchingSuggestions(@PathVariable Long id) {
        return ResponseEntity.ok(lostItemService.getMatches(id));
    }

    @GetMapping("/{id}/qr")
    public ResponseEntity<Map<String, String>> getQrCode(@PathVariable Long id) {
        String detailUrl = "http://localhost:5173/lost-item/" + id;
        String qrBase64 = QrCodeGenerator.generateQrCodeBase64(detailUrl, 250, 250);
        return ResponseEntity.ok(Map.of("qrCode", "data:image/png;base64," + qrBase64));
    }
}

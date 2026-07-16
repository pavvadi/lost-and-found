package com.lostandfound.controller;

import com.lostandfound.dto.ClaimRequest;
import com.lostandfound.dto.ClaimResponse;
import com.lostandfound.service.ClaimService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimService claimService;

    @Autowired
    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @PostMapping
    public ResponseEntity<ClaimResponse> submitClaim(Principal principal, @Valid @RequestBody ClaimRequest request) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(claimService.submitClaim(principal.getName(), request));
    }

    @GetMapping("/my-claims")
    public ResponseEntity<List<ClaimResponse>> getMyClaims(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(claimService.getMyClaims(principal.getName()));
    }

    @GetMapping("/item/{itemId}")
    public ResponseEntity<List<ClaimResponse>> getItemClaims(@PathVariable Long itemId, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(claimService.getItemClaims(itemId, principal.getName()));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<ClaimResponse> approveClaim(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(claimService.approveClaim(id, principal.getName()));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ClaimResponse> rejectClaim(@PathVariable Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(claimService.rejectClaim(id, principal.getName()));
    }
}

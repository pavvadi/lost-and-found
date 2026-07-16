package com.lostandfound.repository;

import com.lostandfound.entity.Claim;
import com.lostandfound.entity.FoundItem;
import com.lostandfound.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClaimRepository extends JpaRepository<Claim, Long> {
    List<Claim> findByClaimantOrderByCreatedAtDesc(User claimant);
    List<Claim> findByFoundItemOrderByCreatedAtDesc(FoundItem foundItem);
    boolean existsByFoundItemAndClaimant(FoundItem foundItem, User claimant);
    long countByStatus(String status);
}

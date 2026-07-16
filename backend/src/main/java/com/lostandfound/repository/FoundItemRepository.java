package com.lostandfound.repository;

import com.lostandfound.entity.FoundItem;
import com.lostandfound.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoundItemRepository extends JpaRepository<FoundItem, Long>, JpaSpecificationExecutor<FoundItem> {
    List<FoundItem> findByUserOrderByCreatedAtDesc(User user);
    List<FoundItem> findTop5ByStatusOrderByCreatedAtDesc(String status);
    long countByStatus(String status);
}

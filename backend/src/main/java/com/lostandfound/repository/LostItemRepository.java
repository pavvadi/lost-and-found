package com.lostandfound.repository;

import com.lostandfound.entity.LostItem;
import com.lostandfound.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LostItemRepository extends JpaRepository<LostItem, Long>, JpaSpecificationExecutor<LostItem> {
    List<LostItem> findByUserOrderByCreatedAtDesc(User user);
    List<LostItem> findTop5ByStatusOrderByCreatedAtDesc(String status);
    long countByStatus(String status);
}

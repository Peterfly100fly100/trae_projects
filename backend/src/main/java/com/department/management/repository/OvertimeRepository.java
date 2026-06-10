package com.department.management.repository;

import com.department.management.entity.OvertimeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * 加班记录Repository
 */
@Repository
public interface OvertimeRepository extends JpaRepository<OvertimeRecord, Long> {

    Optional<OvertimeRecord> findByUserIdAndDate(Long userId, LocalDate date);

    List<OvertimeRecord> findByUserId(Long userId);

    List<OvertimeRecord> findByDate(LocalDate date);

    void deleteByUserIdAndDate(Long userId, LocalDate date);
}
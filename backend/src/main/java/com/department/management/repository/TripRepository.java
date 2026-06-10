package com.department.management.repository;

import com.department.management.entity.TripRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * 出差记录Repository
 */
@Repository
public interface TripRepository extends JpaRepository<TripRecord, Long> {

    Optional<TripRecord> findByUserIdAndStartDate(Long userId, LocalDate startDate);

    List<TripRecord> findByUserId(Long userId);

    List<TripRecord> findByStartDate(LocalDate startDate);

    void deleteByUserIdAndStartDate(Long userId, LocalDate startDate);
}
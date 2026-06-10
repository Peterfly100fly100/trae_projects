package com.department.management.service;

import com.department.management.dto.OvertimeRequest;
import com.department.management.dto.OvertimeResponse;
import com.department.management.entity.OvertimeRecord;
import com.department.management.entity.User;
import com.department.management.repository.OvertimeRepository;
import com.department.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 加班服务
 */
@Service
@RequiredArgsConstructor
public class OvertimeService {

    private final OvertimeRepository overtimeRepository;
    private final UserRepository userRepository;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Transactional
    public OvertimeRecord saveOvertime(OvertimeRequest request) {
        LocalDate date = LocalDate.parse(request.getDate(), FORMATTER);

        OvertimeRecord existing = overtimeRepository.findByUserIdAndDate(request.getUserId(), date).orElse(null);
        
        if (existing != null) {
            existing.setHours(request.getHours());
            existing.setRemark(request.getRemark());
            return overtimeRepository.save(existing);
        }

        OvertimeRecord record = new OvertimeRecord();
        record.setUserId(request.getUserId());
        record.setDate(date);
        record.setHours(request.getHours());
        record.setRemark(request.getRemark());

        return overtimeRepository.save(record);
    }

    public OvertimeRecord getOvertime(Long userId, String date) {
        LocalDate localDate = LocalDate.parse(date, FORMATTER);
        return overtimeRepository.findByUserIdAndDate(userId, localDate)
                .orElse(null);
    }

    public List<OvertimeRecord> getOvertimeByUser(Long userId) {
        return overtimeRepository.findByUserId(userId);
    }

    public List<OvertimeRecord> getOvertimeByDate(String date) {
        LocalDate localDate = LocalDate.parse(date, FORMATTER);
        return overtimeRepository.findByDate(localDate);
    }

    @Transactional
    public void deleteOvertime(Long userId, String date) {
        LocalDate localDate = LocalDate.parse(date, FORMATTER);
        overtimeRepository.deleteByUserIdAndDate(userId, localDate);
    }

    @Transactional
    public void deleteOvertimeById(Long id) {
        overtimeRepository.deleteById(id);
    }

    public List<OvertimeResponse> getOvertimeRecordsByUser(Long userId, Integer isAdmin) {
        List<OvertimeRecord> records;
        
        if (isAdmin != null && isAdmin == 1) {
            records = overtimeRepository.findAll();
        } else {
            records = overtimeRepository.findByUserId(userId);
        }
        
        return records.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<OvertimeResponse> getAllOvertimeRecords() {
        return overtimeRepository.findAll().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    private OvertimeResponse convertToResponse(OvertimeRecord record) {
        User user = userRepository.findById(record.getUserId()).orElse(null);
        String username = user != null ? user.getRealName() : "未知用户";
        
        return OvertimeResponse.builder()
                .id(record.getId())
                .userId(record.getUserId())
                .username(username)
                .date(record.getDate().format(FORMATTER))
                .hours(record.getHours())
                .reason(record.getRemark())
                .createdAt(record.getCreatedAt() != null ? record.getCreatedAt().toString() : null)
                .build();
    }
}
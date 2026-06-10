package com.department.management.service;

import com.department.management.dto.TripRequest;
import com.department.management.dto.TripResponse;
import com.department.management.entity.TripRecord;
import com.department.management.entity.User;
import com.department.management.entity.UserStatus;
import com.department.management.repository.TripRepository;
import com.department.management.repository.UserRepository;
import com.department.management.repository.UserStatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 出差服务
 */
@Service
@RequiredArgsConstructor
public class TripService {

    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final UserStatusRepository userStatusRepository;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Transactional
    public TripResponse saveTrip(TripRequest request) {
        LocalDate startDate = LocalDate.parse(request.getStartDate(), FORMATTER);

        TripRecord existing = tripRepository.findByUserIdAndStartDate(request.getUserId(), startDate).orElse(null);
        
        TripRecord record;
        if (existing != null) {
            existing.setDestination(request.getDestination());
            existing.setTaskLeader(request.getTaskLeader());
            existing.setReason(request.getReason());
            if (request.getStatus() != null) {
                existing.setStatus(request.getStatus());
            }
            record = tripRepository.save(existing);
        } else {
            record = new TripRecord();
            record.setUserId(request.getUserId());
            record.setStartDate(startDate);
            record.setDestination(request.getDestination());
            record.setTaskLeader(request.getTaskLeader());
            record.setReason(request.getReason());
            record.setStatus(request.getStatus() != null ? request.getStatus() : "in_progress");
            record = tripRepository.save(record);
        }

        updateUserStatus(request.getUserId(), record.getStatus(), startDate);
        return convertToResponse(record);
    }

    private void updateUserStatus(Long userId, String status, LocalDate date) {
        UserStatus userStatus = userStatusRepository.findByUserId(userId)
                .orElse(new UserStatus());
        
        if (userStatus.getId() == null) {
            userStatus.setUserId(userId);
        }

        if ("in_progress".equals(status)) {
            userStatus.setStatus("business_trip");
            userStatus.setTripStartDate(date);
            userStatus.setTripEndDate(null);
        } else if ("completed".equals(status)) {
            userStatus.setStatus("on_duty");
            userStatus.setTripEndDate(date);
        }

        userStatusRepository.save(userStatus);
    }

    public TripResponse getTrip(Long userId, String date) {
        LocalDate localDate = LocalDate.parse(date, FORMATTER);
        TripRecord record = tripRepository.findByUserIdAndStartDate(userId, localDate)
                .orElse(null);
        return record != null ? convertToResponse(record) : null;
    }

    public List<TripResponse> getTripByUser(Long userId) {
        return tripRepository.findByUserId(userId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<TripResponse> getTripByDate(String date) {
        LocalDate localDate = LocalDate.parse(date, FORMATTER);
        return tripRepository.findByStartDate(localDate).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<TripResponse> getAllTrips() {
        return tripRepository.findAll().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteTrip(Long userId, String date) {
        LocalDate localDate = LocalDate.parse(date, FORMATTER);
        tripRepository.deleteByUserIdAndStartDate(userId, localDate);
    }

    @Transactional
    public void deleteTripById(Long id) {
        tripRepository.deleteById(id);
    }

    private TripResponse convertToResponse(TripRecord record) {
        User user = userRepository.findById(record.getUserId()).orElse(null);
        return TripResponse.builder()
                .id(record.getId())
                .userId(record.getUserId())
                .username(user != null ? user.getUsername() : null)
                .realName(user != null ? user.getRealName() : null)
                .destination(record.getDestination())
                .startDate(record.getStartDate())
                .taskLeader(record.getTaskLeader())
                .reason(record.getReason())
                .status(record.getStatus())
                .build();
    }
}
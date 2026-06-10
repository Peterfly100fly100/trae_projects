package com.department.management.service;

import com.department.management.dto.SituationResponse;
import com.department.management.entity.OvertimeRecord;
import com.department.management.entity.TripRecord;
import com.department.management.entity.User;
import com.department.management.entity.UserStatus;
import com.department.management.repository.OvertimeRepository;
import com.department.management.repository.TripRepository;
import com.department.management.repository.UserRepository;
import com.department.management.repository.UserStatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 态势服务
 */
@Service
@RequiredArgsConstructor
public class SituationService {

    private final UserRepository userRepository;
    private final UserStatusRepository userStatusRepository;
    private final OvertimeRepository overtimeRepository;
    private final TripRepository tripRepository;

    public SituationResponse getTodaySituation() {
        LocalDate today = LocalDate.now();

        List<User> users = userRepository.findAll();
        List<UserStatus> statuses = userStatusRepository.findAll();
        List<OvertimeRecord> overtimes = overtimeRepository.findByDate(today);
        List<TripRecord> trips = tripRepository.findByStartDate(today);

        Map<Long, UserStatus> statusMap = statuses.stream()
                .collect(Collectors.toMap(UserStatus::getUserId, s -> s));

        Map<Long, Integer> overtimeMap = overtimes.stream()
                .collect(Collectors.toMap(OvertimeRecord::getUserId, OvertimeRecord::getHours));

        Map<Long, TripRecord> tripMap = trips.stream()
                .collect(Collectors.toMap(TripRecord::getUserId, t -> t));

        List<SituationResponse.UserStatusInfo> userStatusList = new ArrayList<>();

        for (User user : users) {
            UserStatus status = statusMap.get(user.getId());
            Integer hours = overtimeMap.getOrDefault(user.getId(), 0);
            TripRecord trip = tripMap.get(user.getId());

            userStatusList.add(SituationResponse.UserStatusInfo.builder()
                    .userId(user.getId())
                    .realName(user.getRealName())
                    .status(status != null ? status.getStatus() : "on_duty")
                    .overtimeHours(hours)
                    .tripLeader(trip != null ? trip.getTaskLeader() : null)
                    .tripDestination(trip != null ? trip.getDestination() : null)
                    .build());
        }

        int onDutyCount = (int) statuses.stream()
                .filter(s -> "on_duty".equals(s.getStatus()))
                .count();

        int tripStatusCount = (int) statuses.stream()
                .filter(s -> "business_trip".equals(s.getStatus()))
                .count();

        int overtimeCount = overtimes.size();
        int overtimeTotalHours = overtimes.stream()
                .mapToInt(OvertimeRecord::getHours)
                .sum();
        int todayTripCount = trips.size();

        return SituationResponse.builder()
                .onDutyCount(onDutyCount)
                .tripCount(tripStatusCount)
                .overtimeCount(overtimeCount)
                .overtimeTotalHours(overtimeTotalHours)
                .todayTripCount(todayTripCount)
                .userStatusList(userStatusList)
                .build();
    }
}
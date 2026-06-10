package com.department.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 态势响应DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SituationResponse {

    private Integer onDutyCount;
    private Integer tripCount;
    private Integer overtimeCount;
    private Integer overtimeTotalHours;
    private Integer todayTripCount;
    private List<UserStatusInfo> userStatusList;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserStatusInfo {
        private Long userId;
        private String realName;
        private String status;
        private Integer overtimeHours;
        private String tripLeader;
        private String tripDestination;
    }
}
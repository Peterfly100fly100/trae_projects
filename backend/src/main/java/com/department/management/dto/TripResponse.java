package com.department.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * 出差记录响应DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TripResponse {
    private Long id;
    private Long userId;
    private String username;
    private String realName;
    private String destination;
    private LocalDate startDate;
    private String taskLeader;
    private String reason;
    private String status;
}

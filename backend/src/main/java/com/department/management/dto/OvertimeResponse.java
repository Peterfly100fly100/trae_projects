package com.department.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * 加班记录响应DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OvertimeResponse {

    private Long id;

    private Long userId;

    private String username;

    private String date;

    private Integer hours;

    private String reason;

    private String createdAt;
}
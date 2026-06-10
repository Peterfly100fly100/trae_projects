package com.department.management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 出差记录请求DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TripRequest {

    @NotNull(message = "用户ID不能为空")
    private Long userId;

    @NotBlank(message = "开始日期不能为空")
    private String startDate;

    @NotBlank(message = "目的地不能为空")
    private String destination;

    @NotBlank(message = "布置任务领导不能为空")
    private String taskLeader;

    @NotBlank(message = "出差原因不能为空")
    private String reason;

    private String status;
}
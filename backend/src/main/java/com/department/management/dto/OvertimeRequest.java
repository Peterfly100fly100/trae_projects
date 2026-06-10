package com.department.management.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 加班记录请求DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OvertimeRequest {

    @NotNull(message = "用户ID不能为空")
    private Long userId;

    @NotBlank(message = "日期不能为空")
    private String date;

    @NotNull(message = "加班小时数不能为空")
    @Min(value = 0, message = "加班小时数不能小于0")
    @Max(value = 12, message = "加班小时数不能大于12")
    private Integer hours;

    private String remark;
}
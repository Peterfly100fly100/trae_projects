package com.department.management.controller;

import com.department.management.dto.ApiResponse;
import com.department.management.dto.OvertimeRequest;
import com.department.management.dto.OvertimeResponse;
import com.department.management.entity.OvertimeRecord;
import com.department.management.service.OvertimeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 加班管理控制器
 */
@RestController
@RequestMapping("/api/overtime")
@RequiredArgsConstructor
public class OvertimeController {

    private final OvertimeService overtimeService;

    @PostMapping
    public ResponseEntity<ApiResponse<OvertimeRecord>> saveOvertime(@Valid @RequestBody OvertimeRequest request) {
        try {
            OvertimeRecord record = overtimeService.saveOvertime(request);
            return ResponseEntity.ok(ApiResponse.success("加班记录保存成功", record));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<OvertimeRecord>> addOvertime(@Valid @RequestBody OvertimeRequest request) {
        try {
            OvertimeRecord record = overtimeService.saveOvertime(request);
            return ResponseEntity.ok(ApiResponse.success("加班记录添加成功", record));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<OvertimeResponse>>> getOvertimeByUser(
            @PathVariable Long userId,
            @RequestParam(required = false, defaultValue = "0") Integer isAdmin) {
        List<OvertimeResponse> records = overtimeService.getOvertimeRecordsByUser(userId, isAdmin);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/user/{userId}/date/{date}")
    public ResponseEntity<ApiResponse<OvertimeRecord>> getOvertimeByUserAndDate(
            @PathVariable Long userId,
            @PathVariable String date) {
        OvertimeRecord record = overtimeService.getOvertime(userId, date);
        return ResponseEntity.ok(ApiResponse.success(record));
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<ApiResponse<List<OvertimeRecord>>> getOvertimeByDate(@PathVariable String date) {
        List<OvertimeRecord> records = overtimeService.getOvertimeByDate(date);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<OvertimeResponse>>> getAllOvertime() {
        List<OvertimeResponse> records = overtimeService.getAllOvertimeRecords();
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @DeleteMapping("/user/{userId}/date/{date}")
    public ResponseEntity<ApiResponse<Void>> deleteOvertime(
            @PathVariable Long userId,
            @PathVariable String date) {
        overtimeService.deleteOvertime(userId, date);
        return ResponseEntity.ok(ApiResponse.success("加班记录已删除", null));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteOvertimeById(@PathVariable Long id) {
        overtimeService.deleteOvertimeById(id);
        return ResponseEntity.ok(ApiResponse.success("加班记录已删除", null));
    }
}
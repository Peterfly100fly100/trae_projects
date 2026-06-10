package com.department.management.controller;

import com.department.management.dto.ApiResponse;
import com.department.management.dto.TripRequest;
import com.department.management.dto.TripResponse;
import com.department.management.service.TripService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 出差管理控制器
 */
@RestController
@RequestMapping("/api/trip")
@RequiredArgsConstructor
public class TripController {

    private final TripService tripService;

    @PostMapping
    public ResponseEntity<ApiResponse<TripResponse>> saveTrip(@Valid @RequestBody TripRequest request) {
        try {
            TripResponse record = tripService.saveTrip(request);
            return ResponseEntity.ok(ApiResponse.success("出差记录保存成功", record));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @PostMapping("/apply")
    public ResponseEntity<ApiResponse<TripResponse>> applyTrip(@Valid @RequestBody TripRequest request) {
        try {
            TripResponse record = tripService.saveTrip(request);
            return ResponseEntity.ok(ApiResponse.success("出差申请成功", record));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<TripResponse>>> getTripByUser(@PathVariable Long userId) {
        List<TripResponse> records = tripService.getTripByUser(userId);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<TripResponse>>> getAllTrips() {
        List<TripResponse> records = tripService.getAllTrips();
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/user/{userId}/date/{date}")
    public ResponseEntity<ApiResponse<TripResponse>> getTripByUserAndDate(
            @PathVariable Long userId,
            @PathVariable String date) {
        TripResponse record = tripService.getTrip(userId, date);
        return ResponseEntity.ok(ApiResponse.success(record));
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<ApiResponse<List<TripResponse>>> getTripByDate(@PathVariable String date) {
        List<TripResponse> records = tripService.getTripByDate(date);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @DeleteMapping("/user/{userId}/date/{date}")
    public ResponseEntity<ApiResponse<Void>> deleteTrip(
            @PathVariable Long userId,
            @PathVariable String date) {
        tripService.deleteTrip(userId, date);
        return ResponseEntity.ok(ApiResponse.success("出差记录已删除", null));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTripById(@PathVariable Long id) {
        tripService.deleteTripById(id);
        return ResponseEntity.ok(ApiResponse.success("出差记录已删除", null));
    }
}
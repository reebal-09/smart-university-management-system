package com.university.universitymanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDTO {
    private String role;

    private long totalStudents;
    private long totalFaculty;
    private long totalCourses;
    private long totalEnrollments;
    private long totalAttendanceRecords;
    private long totalGrades;
    private long totalAssignments;
    private long totalSubmissions;

    private long myCourses;
    private long myEnrollments;
    private long pendingActions;
    private long pendingAssignments;
    private long pendingSubmissions;
    private long highRiskStudents;

    private double averageAttendancePercentage;
    private double averageMarks;


    @Builder.Default
    private List<ChartPointDTO> attendanceTrend = new ArrayList<>();

    @Builder.Default
    private List<ChartPointDTO> gradeDistribution = new ArrayList<>();

    @Builder.Default
    private List<ChartPointDTO> assignmentProgress = new ArrayList<>();

    @Builder.Default
    private List<ChartPointDTO> moduleOverview = new ArrayList<>();

    @Builder.Default
    private List<String> notices = new ArrayList<>();
}

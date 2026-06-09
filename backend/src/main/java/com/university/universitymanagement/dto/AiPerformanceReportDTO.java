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
public class AiPerformanceReportDTO {
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String studentRollNo;

    private Long courseId;
    private String courseCode;
    private String courseName;
    private String facultyName;

    private double attendancePercentage;
    private long attendanceRecords;
    private double averageMarks;
    private long gradeRecords;

    private long totalAssignments;
    private long submittedAssignments;
    private long pendingAssignments;
    private long lateSubmissions;
    private long gradedSubmissions;

    private int riskScore;
    private String riskLevel;
    private String recommendation;

    @Builder.Default
    private List<String> reasons = new ArrayList<>();
}

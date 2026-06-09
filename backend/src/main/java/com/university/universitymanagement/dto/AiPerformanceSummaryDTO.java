package com.university.universitymanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiPerformanceSummaryDTO {
    private String role;
    private LocalDateTime generatedAt;
    private long totalReports;
    private long highRiskCount;
    private long mediumRiskCount;
    private long lowRiskCount;
    private double averageRiskScore;

    @Builder.Default
    private List<ChartPointDTO> riskDistribution = new ArrayList<>();

    @Builder.Default
    private List<ChartPointDTO> topRiskStudents = new ArrayList<>();

    @Builder.Default
    private List<AiPerformanceReportDTO> reports = new ArrayList<>();
}

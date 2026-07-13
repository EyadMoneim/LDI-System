package com.ldi.eventms.scan.service;

import com.ldi.eventms.participant.dto.ParticipantDTO;
import com.ldi.eventms.participant.service.ParticipantService;
import com.ldi.eventms.scan.dto.ScanRecordDTO;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportExportService {

    private final ParticipantService participantService;
    private final ScanService scanService;

    public byte[] exportReportToExcel() {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Header styling
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());

            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

            // =============== Sheet 1: Participants Summary ===============
            Sheet participantsSheet = workbook.createSheet("Participants");
            String[] participantCols = {"#", "Full Name", "Unique Code", "Email", "Gender", "University", "Role", "Checked In"};
            Row pHeader = participantsSheet.createRow(0);
            for (int i = 0; i < participantCols.length; i++) {
                Cell cell = pHeader.createCell(i);
                cell.setCellValue(participantCols[i]);
                cell.setCellStyle(headerStyle);
            }

            List<ParticipantDTO> participants = participantService.getAllParticipants(
                    PageRequest.of(0, 10000, Sort.by("fullName").ascending())).getContent();

            int pRow = 1;
            for (ParticipantDTO p : participants) {
                Row row = participantsSheet.createRow(pRow);
                row.createCell(0).setCellValue(pRow);
                row.createCell(1).setCellValue(p.getFullName() != null ? p.getFullName() : "");
                row.createCell(2).setCellValue(p.getUniqueCode() != null ? p.getUniqueCode() : "");
                row.createCell(3).setCellValue(p.getEmail() != null ? p.getEmail() : "");
                row.createCell(4).setCellValue(p.getGender() != null ? p.getGender() : "");
                row.createCell(5).setCellValue(p.getUniversity() != null ? p.getUniversity() : "");
                row.createCell(6).setCellValue(p.getParticipantRole() != null ? p.getParticipantRole() : "");
                row.createCell(7).setCellValue(p.isCheckedIn() ? "Yes" : "No");
                pRow++;
            }
            for (int i = 0; i < participantCols.length; i++) participantsSheet.autoSizeColumn(i);

            // =============== Sheet 2: Check-in (Main Gate) Log ===============
            Sheet checkInSheet = workbook.createSheet("Check-in Log");
            String[] scanCols = {"#", "Participant Name", "Unique Code", "Role", "Scan Time"};
            Row sHeader = checkInSheet.createRow(0);
            for (int i = 0; i < scanCols.length; i++) {
                Cell cell = sHeader.createCell(i);
                cell.setCellValue(scanCols[i]);
                cell.setCellStyle(headerStyle);
            }

            List<ScanRecordDTO> mainGateScans = scanService.getHistoryByContext("MAIN_GATE");
            int sRow = 1;
            for (ScanRecordDTO scan : mainGateScans) {
                Row row = checkInSheet.createRow(sRow);
                row.createCell(0).setCellValue(sRow);
                row.createCell(1).setCellValue(scan.getParticipant() != null ? scan.getParticipant().getFullName() : "");
                row.createCell(2).setCellValue(scan.getParticipant() != null ? scan.getParticipant().getUniqueCode() : "");
                row.createCell(3).setCellValue(scan.getParticipant() != null ? (scan.getParticipant().getParticipantRole() != null ? scan.getParticipant().getParticipantRole() : "") : "");
                row.createCell(4).setCellValue(scan.getScanTime() != null ? scan.getScanTime().format(fmt) : "");
                sRow++;
            }
            for (int i = 0; i < scanCols.length; i++) checkInSheet.autoSizeColumn(i);

            // =============== Sheet 3: Summary Statistics ===============
            Sheet summarySheet = workbook.createSheet("Summary");
            String[] summaryCols = {"Metric", "Value"};
            Row sumHeader = summarySheet.createRow(0);
            for (int i = 0; i < summaryCols.length; i++) {
                Cell cell = sumHeader.createCell(i);
                cell.setCellValue(summaryCols[i]);
                cell.setCellStyle(headerStyle);
            }

            long checkedIn = participants.stream().filter(ParticipantDTO::isCheckedIn).count();
            Object[][] stats = {
                    {"Total Participants", participants.size()},
                    {"Checked In", checkedIn},
                    {"Not Checked In", participants.size() - checkedIn},
                    {"Check-in Rate", participants.size() > 0 ? String.format("%.1f%%", (checkedIn * 100.0 / participants.size())) : "0%"},
                    {"Main Gate Scans", mainGateScans.size()},
            };

            for (int i = 0; i < stats.length; i++) {
                Row row = summarySheet.createRow(i + 1);
                row.createCell(0).setCellValue(stats[i][0].toString());
                row.createCell(1).setCellValue(stats[i][1].toString());
            }
            summarySheet.autoSizeColumn(0);
            summarySheet.autoSizeColumn(1);

            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new RuntimeException("Failed to export report to Excel", e);
        }
    }
}

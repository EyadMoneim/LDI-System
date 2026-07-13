package com.ldi.eventms.meal.service;

import com.ldi.eventms.scan.dto.ScanRecordDTO;
import com.ldi.eventms.scan.service.ScanService;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MealExportService {

    private final ScanService scanService;

    public byte[] exportMealRecordsToExcel(String context) {
        List<ScanRecordDTO> scans = scanService.getHistoryByContext(context);

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Restaurant - " + context);

            // Header styling
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());

            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setBorderBottom(BorderStyle.THIN);

            // Data style
            CellStyle dataStyle = workbook.createCellStyle();
            dataStyle.setBorderBottom(BorderStyle.THIN);
            dataStyle.setBorderTop(BorderStyle.THIN);
            dataStyle.setBorderLeft(BorderStyle.THIN);
            dataStyle.setBorderRight(BorderStyle.THIN);

            // Header Row
            Row headerRow = sheet.createRow(0);
            String[] columns = {"#", "Full Name", "Unique Code", "University", "Role", "Meal Context", "Scan Time"};

            for (int col = 0; col < columns.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(columns[col]);
                cell.setCellStyle(headerStyle);
            }

            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

            int rowIdx = 1;
            for (ScanRecordDTO scan : scans) {
                Row row = sheet.createRow(rowIdx);
                row.createCell(0).setCellValue(rowIdx);
                row.createCell(1).setCellValue(scan.getParticipant() != null ? scan.getParticipant().getFullName() : "");
                row.createCell(2).setCellValue(scan.getParticipant() != null ? scan.getParticipant().getUniqueCode() : "");
                row.createCell(3).setCellValue(scan.getParticipant() != null ? (scan.getParticipant().getUniversity() != null ? scan.getParticipant().getUniversity() : "") : "");
                row.createCell(4).setCellValue(scan.getParticipant() != null ? (scan.getParticipant().getParticipantRole() != null ? scan.getParticipant().getParticipantRole() : "") : "");
                row.createCell(5).setCellValue(scan.getContext() != null ? scan.getContext() : context);
                row.createCell(6).setCellValue(scan.getScanTime() != null ? scan.getScanTime().format(fmt) : "");
                rowIdx++;
            }

            // Auto-size columns
            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new RuntimeException("Failed to export restaurant data to Excel", e);
        }
    }
}

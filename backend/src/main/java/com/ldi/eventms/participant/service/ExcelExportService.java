package com.ldi.eventms.participant.service;

import com.ldi.eventms.participant.dto.ParticipantDTO;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ExcelExportService {

    public byte[] exportParticipantsToExcel(List<ParticipantDTO> participants) {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Participants");

            // Header styling
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.BLUE.getIndex());

            CellStyle headerCellStyle = workbook.createCellStyle();
            headerCellStyle.setFont(headerFont);
            headerCellStyle.setBorderBottom(BorderStyle.THIN);

            // Row for Header
            Row headerRow = sheet.createRow(0);
            String[] columns = {"ID", "Full Name", "Unique Code", "Email", "Gender", "University", "Role", "Checked In"};

            for (int col = 0; col < columns.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(columns[col]);
                cell.setCellStyle(headerCellStyle);
            }

            int rowIdx = 1;
            for (ParticipantDTO participant : participants) {
                Row row = sheet.createRow(rowIdx++);

                row.createCell(0).setCellValue(participant.getId());
                row.createCell(1).setCellValue(participant.getFullName() != null ? participant.getFullName() : "");
                row.createCell(2).setCellValue(participant.getUniqueCode() != null ? participant.getUniqueCode() : "");
                row.createCell(3).setCellValue(participant.getEmail() != null ? participant.getEmail() : "");
                row.createCell(4).setCellValue(participant.getGender() != null ? participant.getGender() : "");
                row.createCell(5).setCellValue(participant.getUniversity() != null ? participant.getUniversity() : "");
                row.createCell(6).setCellValue(participant.getParticipantRole() != null ? participant.getParticipantRole() : "");
                row.createCell(7).setCellValue(participant.isCheckedIn() ? "Yes" : "No");
            }

            // Auto-size columns
            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new RuntimeException("Failed to export data to Excel file", e);
        }
    }
}

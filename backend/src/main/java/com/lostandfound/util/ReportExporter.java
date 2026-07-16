package com.lostandfound.util;

import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.lostandfound.entity.LostItem;
import com.lostandfound.entity.FoundItem;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.List;

public class ReportExporter {

    public static ByteArrayInputStream exportPdf(List<LostItem> lostItems, List<FoundItem> foundItems) {
        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = new Font(Font.HELVETICA, 18, Font.BOLD);
            Font sectionFont = new Font(Font.HELVETICA, 14, Font.BOLD);

            // Report Header
            document.add(new Paragraph("Lost and Found Portal - Summary Report", titleFont));
            document.add(new Paragraph("Generated on: " + java.time.LocalDateTime.now().toString()));
            document.add(new Paragraph(" "));

            // Lost Items Section
            document.add(new Paragraph("Lost Items Reports", sectionFont));
            document.add(new Paragraph(" "));

            PdfPTable lostTable = new PdfPTable(6);
            lostTable.setWidthPercentage(100);
            lostTable.addCell("ID");
            lostTable.addCell("Item Name");
            lostTable.addCell("Category");
            lostTable.addCell("Date Lost");
            lostTable.addCell("Location");
            lostTable.addCell("Status");

            for (LostItem item : lostItems) {
                lostTable.addCell(String.valueOf(item.getId()));
                lostTable.addCell(item.getItemName());
                lostTable.addCell(item.getCategory().getName());
                lostTable.addCell(item.getDateLost().toString());
                lostTable.addCell(item.getLocationLost());
                lostTable.addCell(item.getStatus());
            }
            document.add(lostTable);
            document.add(new Paragraph(" "));

            // Found Items Section
            document.add(new Paragraph("Found Items Reports", sectionFont));
            document.add(new Paragraph(" "));

            PdfPTable foundTable = new PdfPTable(6);
            foundTable.setWidthPercentage(100);
            foundTable.addCell("ID");
            foundTable.addCell("Item Name");
            foundTable.addCell("Category");
            foundTable.addCell("Date Found");
            foundTable.addCell("Location");
            foundTable.addCell("Status");

            for (FoundItem item : foundItems) {
                foundTable.addCell(String.valueOf(item.getId()));
                foundTable.addCell(item.getItemName());
                foundTable.addCell(item.getCategory().getName());
                foundTable.addCell(item.getDateFound().toString());
                foundTable.addCell(item.getFoundLocation());
                foundTable.addCell(item.getStatus());
            }
            document.add(foundTable);

            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    public static String exportCsv(List<LostItem> lostItems, List<FoundItem> foundItems) {
        StringBuilder csv = new StringBuilder();
        csv.append("Type,ID,Item Name,Category,Brand,Color,Date,Location,Status\n");

        for (LostItem item : lostItems) {
            csv.append("LOST,")
                    .append(item.getId()).append(",")
                    .append("\"").append(item.getItemName().replace("\"", "\"\"")).append("\",")
                    .append("\"").append(item.getCategory().getName()).append("\",")
                    .append("\"").append(item.getBrand() != null ? item.getBrand().replace("\"", "\"\"") : "").append("\",")
                    .append("\"").append(item.getColor() != null ? item.getColor() : "").append("\",")
                    .append(item.getDateLost()).append(",")
                    .append("\"").append(item.getLocationLost().replace("\"", "\"\"")).append("\",")
                    .append(item.getStatus()).append("\n");
        }

        for (FoundItem item : foundItems) {
            csv.append("FOUND,")
                    .append(item.getId()).append(",")
                    .append("\"").append(item.getItemName().replace("\"", "\"\"")).append("\",")
                    .append("\"").append(item.getCategory().getName()).append("\",")
                    .append("\"").append(item.getBrand() != null ? item.getBrand().replace("\"", "\"\"") : "").append("\",")
                    .append("\"").append(item.getColor() != null ? item.getColor() : "").append("\",")
                    .append(item.getDateFound()).append(",")
                    .append("\"").append(item.getFoundLocation().replace("\"", "\"\"")).append("\",")
                    .append(item.getStatus()).append("\n");
        }

        return csv.toString();
    }
}

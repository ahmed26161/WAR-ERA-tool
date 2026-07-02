import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  VerticalAlign,
  Header,
  Footer,
  HeightRule
} from "docx";
import { CountryData, MUData } from "./types";

// Helper to parse damage strings like "M109.99", "m29.28", "16.4" into numbers
export function parseDamage(val: string): number {
  if (!val) return 0;
  const clean = val.replace(/,/g, "").trim();
  
  // Look for M/m prefix or suffix
  const hasM = /^[Mm]/i.test(clean) || /[Mm]$/i.test(clean);
  const hasK = /^[Kk]/i.test(clean) || /[Kk]$/i.test(clean);
  
  // Extract number
  const numMatch = clean.match(/[0-9.]+/);
  if (!numMatch) return 0;
  
  const num = parseFloat(numMatch[0]) || 0;
  
  if (hasM) {
    return num * 1000000;
  }
  if (hasK) {
    return num * 1000;
  }
  
  // Default to millions if no indicator is present but values are small (like in typical war era reports)
  // Let's assume if it is less than 1000 and has no indicator, it might represent millions,
  // but to be safe, if we parse a pure number, we just return it.
  return num;
}

// Format number back to "Mxx.xx"
export function formatDamage(num: number): string {
  if (num >= 1000000) {
    return "M" + (num / 1000000).toFixed(2);
  }
  if (num >= 1000) {
    return "K" + (num / 1000).toFixed(2);
  }
  return num.toFixed(2);
}

// Generates the report Word Document (.docx)
export function generateWordReport(
  countries: CountryData[],
  mus: MUData[],
  reportDate: string
): Promise<Blob> {
  // 1. Calculate Totals for Combined Overview
  let totalDailyDamageNum = 0;
  let totalPilled = 0;
  let totalWar = 0;

  countries.forEach((c) => {
    totalDailyDamageNum += parseDamage(c.dailyDamage);
    totalPilled += c.pilledPlayers || 0;
    totalWar += c.warPlayers || 0;
  });

  const formattedTotalDamage = formatDamage(totalDailyDamageNum);
  const formattedCombinedPilledWar = `${totalPilled}/${totalWar}`;

  // Get dynamic names for combined overview header
  const countryNamesEng = countries.map((c) => c.name).join(" / ");
  const countryNamesAr = countries.map((c) => c.nameAr || c.name).join(" / ");
  const combinedHeaderTitle = `${countryNamesEng} — Combined Overview | ${countryNamesAr}`;

  // Common borders for tables
  const cellBorders = {
    top: { style: BorderStyle.SINGLE, size: 4, color: "A0ABBA" },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: "A0ABBA" },
    left: { style: BorderStyle.SINGLE, size: 4, color: "A0ABBA" },
    right: { style: BorderStyle.SINGLE, size: 4, color: "A0ABBA" },
  };

  const headerBorders = {
    top: { style: BorderStyle.SINGLE, size: 4, color: "113A70" },
    bottom: { style: BorderStyle.SINGLE, size: 8, color: "113A70" },
    left: { style: BorderStyle.SINGLE, size: 4, color: "113A70" },
    right: { style: BorderStyle.SINGLE, size: 4, color: "113A70" },
  };

  // Common padding (margins in dxa: 144 dxa = 0.1 inch)
  const cellMargins = {
    top: 140,
    bottom: 140,
    left: 200,
    right: 200,
  };

  // Header shading
  const headerShading = {
    fill: "113A70", // Dark blue from image
  };

  // --- Create COUNTRY REPORT Table ---
  const countryTableRows = [
    // Table Header Row
    new TableRow({
      children: [
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "Country", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
              alignment: AlignmentType.CENTER,
            }),
          ],
          shading: headerShading,
          borders: headerBorders,
          margins: cellMargins,
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 25, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "Daily Damage", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
              alignment: AlignmentType.CENTER,
            }),
          ],
          shading: headerShading,
          borders: headerBorders,
          margins: cellMargins,
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 25, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "Top Daily Damage", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
              alignment: AlignmentType.CENTER,
            }),
          ],
          shading: headerShading,
          borders: headerBorders,
          margins: cellMargins,
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 25, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "Players Pilled/WAR", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
              alignment: AlignmentType.CENTER,
            }),
          ],
          shading: headerShading,
          borders: headerBorders,
          margins: cellMargins,
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 25, type: WidthType.PERCENTAGE },
        }),
      ],
    }),
  ];

  // Add Country Data Rows
  countries.forEach((c) => {
    countryTableRows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: c.name, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: c.dailyDamage, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: c.topDailyDamage, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: `${c.pilledPlayers}/${c.warPlayers}`, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
        ],
      })
    );
  });

  const countryTable = new Table({
    rows: countryTableRows,
    width: { size: 100, type: WidthType.PERCENTAGE },
  });

  // --- Create COMBINED OVERVIEW Table ---
  const combinedTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      // Header Row
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: "Total Daily Damage", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            shading: headerShading,
            borders: headerBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
            width: { size: 50, type: WidthType.PERCENTAGE },
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: "Players Pilled/WAR", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            shading: headerShading,
            borders: headerBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
            width: { size: 50, type: WidthType.PERCENTAGE },
          }),
        ],
      }),
      // Data Row
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: formattedTotalDamage, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: formattedCombinedPilledWar, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
        ],
      }),
    ],
  });

  // --- Create MU REPORT Table ---
  const muTableRows = [
    // Header Row
    new TableRow({
      children: [
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "MU Name", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
              alignment: AlignmentType.CENTER,
            }),
          ],
          shading: headerShading,
          borders: headerBorders,
          margins: cellMargins,
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 28, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "Daily Damage", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
              alignment: AlignmentType.CENTER,
            }),
          ],
          shading: headerShading,
          borders: headerBorders,
          margins: cellMargins,
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 24, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "Top Daily Damage", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
              alignment: AlignmentType.CENTER,
            }),
          ],
          shading: headerShading,
          borders: headerBorders,
          margins: cellMargins,
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 24, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "Players Pilled/WAR", bold: true, color: "FFFFFF", size: 20, font: "Inter" })],
              alignment: AlignmentType.CENTER,
            }),
          ],
          shading: headerShading,
          borders: headerBorders,
          margins: cellMargins,
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 24, type: WidthType.PERCENTAGE },
        }),
      ],
    }),
  ];

  // Add MU Data Rows
  mus.forEach((m) => {
    muTableRows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: m.name, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: m.dailyDamage, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: m.topDailyDamage, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: `${m.pilledPlayers}/${m.warPlayers}`, size: 20, font: "Inter", color: "1F2937" })],
                alignment: AlignmentType.CENTER,
              }),
            ],
            borders: cellBorders,
            margins: cellMargins,
            verticalAlign: VerticalAlign.CENTER,
          }),
        ],
      })
    );
  });

  const muTable = new Table({
    rows: muTableRows,
    width: { size: 100, type: WidthType.PERCENTAGE },
  });

  // --- Construct Document ---
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1000,
              bottom: 1000,
              left: 1200,
              right: 1200,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              // Top horizontal blue border
              new Paragraph({
                border: {
                  bottom: {
                    color: "113A70",
                    space: 4,
                    size: 12,
                    style: BorderStyle.SINGLE,
                  },
                },
                children: [
                  new TextRun({
                    text: "📋 Daily Report | التقرير اليومي",
                    bold: true,
                    size: 18,
                    color: "113A70",
                    font: "Inter",
                  }),
                ],
                alignment: AlignmentType.RIGHT,
                spacing: { after: 150 },
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                border: {
                  top: {
                    color: "CCCCCC",
                    space: 4,
                    size: 4,
                    style: BorderStyle.SINGLE,
                  },
                },
                children: [
                  new TextRun({
                    text: "Confidential • Page 1 of 1",
                    size: 16,
                    color: "6B7280",
                    font: "Inter",
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 150 },
              }),
            ],
          }),
        },
        children: [
          // Center Title: COUNTRY REPORT
          new Paragraph({
            children: [
              new TextRun({
                text: "COUNTRY REPORT",
                bold: true,
                size: 48, // 24pt
                color: "113A70",
                font: "Inter",
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 50 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Daily Performance Summary by Country",
                italics: true,
                size: 20, // 10pt
                color: "6B7280",
                font: "Inter",
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
          }),

          // COUNTRY REPORT Table
          countryTable,

          // Spacing
          new Paragraph({ spacing: { before: 400, after: 100 } }),

          // Egypt / Benin — Combined Overview | مصر /بنين
          new Paragraph({
            border: {
              top: { color: "CCCCCC", space: 6, size: 6, style: BorderStyle.SINGLE },
              bottom: { color: "CCCCCC", space: 6, size: 6, style: BorderStyle.SINGLE },
            },
            children: [
              new TextRun({
                text: combinedHeaderTitle,
                bold: true,
                size: 24, // 12pt
                color: "113A70",
                font: "Inter",
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 200 },
          }),

          // COMBINED OVERVIEW Table
          combinedTable,

          // Spacing
          new Paragraph({ spacing: { before: 400, after: 100 } }),

          // MU REPORT Title
          new Paragraph({
            children: [
              new TextRun({
                text: "MU REPORT",
                bold: true,
                size: 48, // 24pt
                color: "113A70",
                font: "Inter",
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 50 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Military Unit Performance Breakdown",
                italics: true,
                size: 20, // 10pt
                color: "6B7280",
                font: "Inter",
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
          }),

          // MU REPORT Table
          muTable,
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}

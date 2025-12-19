import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { prisma } from '@/lib/prisma';
import { parseExcelDate, parseExcelTime, calculateWorkedHours } from '@/lib/attendance-utils';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as unknown[][];

    if (data.length < 2) {
      return NextResponse.json({ error: 'Excel file is empty or has no data rows' }, { status: 400 });
    }

    const headers = (data[0] as string[]).map(h => h?.toString().toLowerCase().trim() || '');
    
    const nameIndex = headers.findIndex(h => 
      h.includes('employee') || h.includes('name') || h.includes('id')
    );
    const dateIndex = headers.findIndex(h => h.includes('date'));
    const inTimeIndex = headers.findIndex(h => 
      h.includes('in') || h.includes('start') || h.includes('check-in') || h.includes('checkin')
    );
    const outTimeIndex = headers.findIndex(h => 
      h.includes('out') || h.includes('end') || h.includes('check-out') || h.includes('checkout')
    );

    if (nameIndex === -1 || dateIndex === -1) {
      return NextResponse.json({ 
        error: 'Could not find required columns. Please ensure your Excel has Employee Name and Date columns.' 
      }, { status: 400 });
    }

    const records: {
      employeeName: string;
      date: Date;
      inTime: string | null;
      outTime: string | null;
    }[] = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i] as unknown[];
      if (!row || row.length === 0) continue;

      const employeeName = row[nameIndex]?.toString().trim();
      const dateValue = parseExcelDate(row[dateIndex]);
      
      if (!employeeName || !dateValue) continue;

      const inTime = inTimeIndex !== -1 ? parseExcelTime(row[inTimeIndex]) : null;
      const outTime = outTimeIndex !== -1 ? parseExcelTime(row[outTimeIndex]) : null;

      records.push({
        employeeName,
        date: dateValue,
        inTime,
        outTime,
      });
    }

    if (records.length === 0) {
      return NextResponse.json({ error: 'No valid records found in the Excel file' }, { status: 400 });
    }

    const uniqueEmployees = [...new Set(records.map(r => r.employeeName))];
    
    for (const name of uniqueEmployees) {
      await prisma.employee.upsert({
        where: { name },
        update: {},
        create: { name },
      });
    }

    let processedCount = 0;
    for (const record of records) {
      const employee = await prisma.employee.findUnique({
        where: { name: record.employeeName },
      });

      if (!employee) continue;

      const workedHours = calculateWorkedHours(record.inTime, record.outTime);
      const isLeave = !record.inTime && !record.outTime;

      const dateOnly = new Date(record.date);
      dateOnly.setHours(0, 0, 0, 0);

      await prisma.attendance.upsert({
        where: {
          employeeId_date: {
            employeeId: employee.id,
            date: dateOnly,
          },
        },
        update: {
          inTime: record.inTime,
          outTime: record.outTime,
          workedHours,
          isLeave,
        },
        create: {
          employeeId: employee.id,
          date: dateOnly,
          inTime: record.inTime,
          outTime: record.outTime,
          workedHours,
          isLeave,
        },
      });

      processedCount++;
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${processedCount} attendance records for ${uniqueEmployees.length} employees`,
      employees: uniqueEmployees,
      recordCount: processedCount,
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ 
      error: 'Failed to process file: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateMonthlyStats, AttendanceRecord } from '@/lib/attendance-utils';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const employeeId = searchParams.get('employeeId');
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    if (!employeeId || !month || !year) {
      return NextResponse.json({ 
        error: 'Missing required parameters: employeeId, month, year' 
      }, { status: 400 });
    }

    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    const monthNum = parseInt(month);
    const yearNum = parseInt(year);

    const startDate = new Date(yearNum, monthNum - 1, 1);
    const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59);

    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        employeeId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });

    const records: AttendanceRecord[] = attendanceRecords.map(record => ({
      employeeName: employee.name,
      date: record.date,
      inTime: record.inTime,
      outTime: record.outTime,
      workedHours: record.workedHours,
      isLeave: record.isLeave,
    }));

    const stats = calculateMonthlyStats(employee.name, records, yearNum, monthNum);

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch attendance data' 
    }, { status: 500 });
  }
}

import { parse, format, getDay, getDaysInMonth, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

export interface AttendanceRecord {
  employeeName: string;
  date: Date;
  inTime: string | null;
  outTime: string | null;
  workedHours: number;
  isLeave: boolean;
}

export interface MonthlyStats {
  employeeName: string;
  month: string;
  year: number;
  totalExpectedHours: number;
  totalActualHours: number;
  leavesUsed: number;
  allowedLeaves: number;
  productivityPercentage: number;
  dailyBreakdown: DailyBreakdown[];
}

export interface DailyBreakdown {
  date: string;
  dayName: string;
  inTime: string | null;
  outTime: string | null;
  expectedHours: number;
  workedHours: number;
  isLeave: boolean;
  isWeekend: boolean;
}

const ALLOWED_LEAVES_PER_MONTH = 2;

export function getExpectedHoursForDay(date: Date): number {
  const dayOfWeek = getDay(date);
  
  if (dayOfWeek === 0) {
    return 0;
  }
  
  if (dayOfWeek === 6) {
    return 4;
  }
  
  return 8.5;
}

export function calculateWorkedHours(inTime: string | null, outTime: string | null): number {
  if (!inTime || !outTime) {
    return 0;
  }

  try {
    const parseTime = (timeStr: string): Date => {
      const cleanTime = timeStr.trim();
      const today = new Date();
      const dateStr = format(today, 'yyyy-MM-dd');
      
      let parsedTime: Date;
      
      if (cleanTime.includes(':')) {
        const [hours, minutes] = cleanTime.split(':').map(Number);
        parsedTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes);
      } else {
        parsedTime = parse(cleanTime, 'HH:mm', today);
      }
      
      return parsedTime;
    };

    const inDate = parseTime(inTime);
    const outDate = parseTime(outTime);
    
    const diffMs = outDate.getTime() - inDate.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    
    return Math.max(0, Math.round(diffHours * 100) / 100);
  } catch (error) {
    console.error('Error parsing time:', error);
    return 0;
  }
}

export function getWorkingDaysInMonth(year: number, month: number): Date[] {
  const start = startOfMonth(new Date(year, month - 1));
  const end = endOfMonth(new Date(year, month - 1));
  
  const allDays = eachDayOfInterval({ start, end });
  
  return allDays.filter(date => {
    const dayOfWeek = getDay(date);
    return dayOfWeek !== 0;
  });
}

export function calculateMonthlyStats(
  employeeName: string,
  attendanceRecords: AttendanceRecord[],
  year: number,
  month: number
): MonthlyStats {
  const workingDays = getWorkingDaysInMonth(year, month);
  const start = startOfMonth(new Date(year, month - 1));
  const end = endOfMonth(new Date(year, month - 1));
  const allDays = eachDayOfInterval({ start, end });
  
  let totalExpectedHours = 0;
  let totalActualHours = 0;
  let leavesUsed = 0;
  
  const dailyBreakdown: DailyBreakdown[] = allDays.map(date => {
    const dayOfWeek = getDay(date);
    const isSunday = dayOfWeek === 0;
    const isSaturday = dayOfWeek === 6;
    const expectedHours = getExpectedHoursForDay(date);
    
    const dateStr = format(date, 'yyyy-MM-dd');
    const record = attendanceRecords.find(r => 
      format(new Date(r.date), 'yyyy-MM-dd') === dateStr
    );
    
    const workedHours = record?.workedHours || 0;
    const isLeave = !isSunday && (!record || record.isLeave || (!record.inTime && !record.outTime));
    
    if (!isSunday) {
      totalExpectedHours += expectedHours;
      totalActualHours += workedHours;
      
      if (isLeave && !record?.inTime && !record?.outTime) {
        leavesUsed++;
      }
    }
    
    return {
      date: dateStr,
      dayName: format(date, 'EEEE'),
      inTime: record?.inTime || null,
      outTime: record?.outTime || null,
      expectedHours,
      workedHours,
      isLeave: isLeave && !isSunday,
      isWeekend: isSunday,
    };
  });
  
  const productivityPercentage = totalExpectedHours > 0 
    ? Math.round((totalActualHours / totalExpectedHours) * 100 * 100) / 100
    : 0;
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  return {
    employeeName,
    month: monthNames[month - 1],
    year,
    totalExpectedHours: Math.round(totalExpectedHours * 100) / 100,
    totalActualHours: Math.round(totalActualHours * 100) / 100,
    leavesUsed,
    allowedLeaves: ALLOWED_LEAVES_PER_MONTH,
    productivityPercentage,
    dailyBreakdown,
  };
}

export function parseExcelDate(value: unknown): Date | null {
  if (!value) return null;
  
  if (value instanceof Date) {
    return value;
  }
  
  if (typeof value === 'number') {
    const excelEpoch = new Date(1899, 11, 30);
    const date = new Date(excelEpoch.getTime() + value * 24 * 60 * 60 * 1000);
    return date;
  }
  
  if (typeof value === 'string') {
    const parsed = new Date(value);
    if (!isNaN(parsed.getTime())) {
      return parsed;
    }
    
    const formats = ['yyyy-MM-dd', 'dd-MM-yyyy', 'MM/dd/yyyy', 'dd/MM/yyyy'];
    for (const fmt of formats) {
      try {
        const result = parse(value, fmt, new Date());
        if (!isNaN(result.getTime())) {
          return result;
        }
      } catch {
        continue;
      }
    }
  }
  
  return null;
}

export function parseExcelTime(value: unknown): string | null {
  if (!value) return null;
  
  if (typeof value === 'number') {
    const totalMinutes = Math.round(value * 24 * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }
  
  if (typeof value === 'string') {
    const cleanValue = value.trim();
    if (/^\d{1,2}:\d{2}$/.test(cleanValue)) {
      return cleanValue;
    }
    if (/^\d{1,2}:\d{2}:\d{2}$/.test(cleanValue)) {
      return cleanValue.substring(0, 5);
    }
  }
  
  return null;
}

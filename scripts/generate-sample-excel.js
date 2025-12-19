const XLSX = require('xlsx');
const path = require('path');

// Generate sample attendance data for January 2024
const generateSampleData = () => {
  const data = [
    ['Employee Name', 'Date', 'In-Time', 'Out-Time']
  ];

  const employees = ['John Doe', 'Jane Smith', 'Bob Johnson'];
  const year = 2024;
  const month = 0; // January

  // Get all days in January 2024
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (const employee of employees) {
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayOfWeek = date.getDay();
      
      // Format date as YYYY-MM-DD
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      // Sunday - no entry
      if (dayOfWeek === 0) {
        continue;
      }

      // Simulate some leaves (random days without attendance)
      const isLeave = Math.random() < 0.08; // ~8% chance of leave

      if (isLeave) {
        // Leave day - empty in/out times
        data.push([employee, dateStr, '', '']);
      } else {
        // Working day
        let inTime, outTime;

        if (dayOfWeek === 6) {
          // Saturday - half day
          const inHour = 10 + Math.floor(Math.random() * 0.5); // 10:00 - 10:30
          const inMin = Math.floor(Math.random() * 30);
          inTime = `${String(inHour).padStart(2, '0')}:${String(inMin).padStart(2, '0')}`;
          
          const outHour = 14 + Math.floor(Math.random() * 0.5);
          const outMin = Math.floor(Math.random() * 30);
          outTime = `${String(outHour).padStart(2, '0')}:${String(outMin).padStart(2, '0')}`;
        } else {
          // Weekday - full day
          const inHour = 9 + Math.floor(Math.random() * 1.5); // 9:00 - 10:30
          const inMin = Math.floor(Math.random() * 60);
          inTime = `${String(inHour).padStart(2, '0')}:${String(inMin).padStart(2, '0')}`;
          
          const outHour = 18 + Math.floor(Math.random() * 1); // 18:00 - 19:00
          const outMin = Math.floor(Math.random() * 60);
          outTime = `${String(outHour).padStart(2, '0')}:${String(outMin).padStart(2, '0')}`;
        }

        data.push([employee, dateStr, inTime, outTime]);
      }
    }
  }

  return data;
};

// Create workbook and worksheet
const data = generateSampleData();
const worksheet = XLSX.utils.aoa_to_sheet(data);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');

// Set column widths
worksheet['!cols'] = [
  { wch: 15 }, // Employee Name
  { wch: 12 }, // Date
  { wch: 10 }, // In-Time
  { wch: 10 }, // Out-Time
];

// Write to file
const outputPath = path.join(__dirname, '..', 'sample-attendance.xlsx');
XLSX.writeFile(workbook, outputPath);

console.log(`Sample Excel file created at: ${outputPath}`);
console.log(`Total rows: ${data.length - 1} (excluding header)`);

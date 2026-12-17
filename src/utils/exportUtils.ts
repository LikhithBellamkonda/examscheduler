import * as XLSX from 'xlsx';
import { SchedulerResult } from '../types/scheduler';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toCsvString(headers: string[], rows: Array<Array<string | number>>): string {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  return [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
}

export function exportTimetableCSV(result: SchedulerResult) {
  const headers = [
    'Subject',
    'Day',
    'Slot',
    'Schedule Label',
    'Students',
    'Room',
    'Room Capacity',
    'Utilization (%)',
    'Invigilator',
  ];
  const rows = result.scheduledExams.map((e) => [
    e.subject,
    `Day ${e.day}`,
    e.slotInDay,
    e.slotLabel,
    e.studentCount,
    e.roomName ?? 'UNASSIGNED',
    e.roomCapacity,
    e.utilization.toFixed(1),
    e.teacherName ? `${e.teacherName} (${e.teacherId})` : 'UNFILLED',
  ]);
  const csv = toCsvString(headers, rows);
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'exam_timetable.csv');
}

export function exportInvigilatorsCSV(result: SchedulerResult) {
  const headers = ['Day', 'Slot', 'Subject', 'Room', 'Teacher ID', 'Teacher Name', 'Department', 'Status'];
  const rows = result.teacherAssignments.map((t) => [
    `Day ${t.day}`,
    t.slotLabel,
    t.subject,
    t.roomName,
    t.teacherId ?? '-',
    t.teacherName ?? 'UNFILLED',
    t.department ?? '-',
    t.status.toUpperCase(),
  ]);
  const csv = toCsvString(headers, rows);
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'invigilator_duties.csv');
}

export function exportSeatingCSV(result: SchedulerResult) {
  const headers = ['StudentID', 'Subject', 'Schedule', 'Room', 'Bench', 'Seat'];
  const rows = result.seatAssignments.map((s) => [
    s.studentId,
    s.subject,
    s.slotLabel,
    s.roomName,
    s.bench,
    s.seat,
  ]);
  const csv = toCsvString(headers, rows);
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'seating_arrangement.csv');
}

export function exportTimetableExcel(result: SchedulerResult) {
  const wb = XLSX.utils.book_new();
  const data = result.scheduledExams.map((e) => ({
    Subject: e.subject,
    Day: `Day ${e.day}`,
    SlotNumber: e.slotInDay,
    Schedule: e.slotLabel,
    Students: e.studentCount,
    Room: e.roomName ?? 'UNASSIGNED',
    Capacity: e.roomCapacity,
    UtilizationPct: Number(e.utilization.toFixed(1)),
    Invigilator: e.teacherName ?? 'UNFILLED',
    TeacherID: e.teacherId ?? '-',
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Timetable');
  XLSX.writeFile(wb, 'exam_timetable.xlsx');
}

export function exportSeatingExcel(result: SchedulerResult) {
  const wb = XLSX.utils.book_new();
  const data = result.seatAssignments.map((s) => ({
    StudentID: s.studentId,
    Subject: s.subject,
    Schedule: s.slotLabel,
    Room: s.roomName,
    Bench: s.bench,
    Seat: s.seat,
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Seating Arrangement');
  XLSX.writeFile(wb, 'seating_arrangement.xlsx');
}

export function exportFullWorkbookExcel(result: SchedulerResult) {
  const wb = XLSX.utils.book_new();

  const timetableSheet = XLSX.utils.json_to_sheet(
    result.scheduledExams.map((e) => ({
      Subject: e.subject,
      Day: `Day ${e.day}`,
      Schedule: e.slotLabel,
      Students: e.studentCount,
      Room: e.roomName ?? 'UNASSIGNED',
      Capacity: e.roomCapacity,
      UtilizationPct: Number(e.utilization.toFixed(1)),
      Invigilator: e.teacherName ?? 'UNFILLED',
    }))
  );
  XLSX.utils.book_append_sheet(wb, timetableSheet, 'Timetable');

  const roomsSheet = XLSX.utils.json_to_sheet(
    result.roomAllocations.map((r) => ({
      Subject: r.subject,
      Schedule: r.slotLabel,
      Room: r.roomName ?? 'UNASSIGNED',
      Students: r.studentCount,
      Capacity: r.roomCapacity,
      UtilizationPct: Number(r.utilization.toFixed(1)),
      Status: r.status,
    }))
  );
  XLSX.utils.book_append_sheet(wb, roomsSheet, 'Room Allocations');

  const invigSheet = XLSX.utils.json_to_sheet(
    result.teacherAssignments.map((t) => ({
      Schedule: t.slotLabel,
      Room: t.roomName,
      Subject: t.subject,
      TeacherID: t.teacherId ?? '-',
      TeacherName: t.teacherName ?? 'UNFILLED',
      Department: t.department ?? '-',
      Status: t.status,
    }))
  );
  XLSX.utils.book_append_sheet(wb, invigSheet, 'Invigilators');

  const seatingSheet = XLSX.utils.json_to_sheet(
    result.seatAssignments.map((s) => ({
      StudentID: s.studentId,
      Subject: s.subject,
      Schedule: s.slotLabel,
      Room: s.roomName,
      Bench: s.bench,
      Seat: s.seat,
    }))
  );
  XLSX.utils.book_append_sheet(wb, seatingSheet, 'Seating Plan');

  const qualitySheet = XLSX.utils.json_to_sheet([
    { Metric: 'Overall Quality Score', Value: `${result.quality.overallScore} / 100` },
    { Metric: 'Rating', Value: result.quality.rating },
    { Metric: 'Student Conflicts', Value: result.quality.studentConflicts },
    { Metric: 'Room Conflicts', Value: result.quality.roomConflicts },
    { Metric: 'Teacher Conflicts', Value: result.quality.teacherConflicts },
    { Metric: 'Average Study Gap (Slots)', Value: Number(result.quality.averageStudyGapSlots.toFixed(2)) },
    { Metric: 'Average Room Utilization (%)', Value: Number(result.quality.averageRoomUtilization.toFixed(1)) },
    { Metric: 'Teacher Balance Score', Value: result.quality.teacherBalanceScore },
    { Metric: 'Total Slots Used', Value: result.quality.totalSlotsUsed },
  ]);
  XLSX.utils.book_append_sheet(wb, qualitySheet, 'Quality Report');

  XLSX.writeFile(wb, 'university_exam_schedule_complete.xlsx');
}

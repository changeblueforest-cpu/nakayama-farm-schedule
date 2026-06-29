import { addDays, toLocalDateString } from "./date";
import type { WorkSchedule } from "./types";

const today = new Date();

export const demoSchedules: WorkSchedule[] = [
  { id: "demo-1", work_date: toLocalDateString(today), employee_name: "田中 太郎", start_time: "07:30", end_time: "16:30", work_location: "第一ハウス", work_task: "トマトの収穫・選果", is_day_off: false, note: "軍手を持参してください" },
  { id: "demo-2", work_date: toLocalDateString(today), employee_name: "佐藤 花子", start_time: "08:00", end_time: "15:00", work_location: "出荷場", work_task: "箱詰め・出荷準備", is_day_off: false, note: null },
  { id: "demo-3", work_date: toLocalDateString(today), employee_name: "鈴木 一郎", start_time: null, end_time: null, work_location: null, work_task: null, is_day_off: true, note: null },
  { id: "demo-4", work_date: toLocalDateString(addDays(today, 1)), employee_name: "田中 太郎", start_time: "08:00", end_time: "17:00", work_location: "南畑", work_task: "苗の植え付け", is_day_off: false, note: null },
  { id: "demo-5", work_date: toLocalDateString(addDays(today, 1)), employee_name: "佐藤 花子", start_time: "07:30", end_time: "16:30", work_location: "第一ハウス", work_task: "収穫・片付け", is_day_off: false, note: "長靴を準備" },
  { id: "demo-6", work_date: toLocalDateString(addDays(today, 1)), employee_name: "鈴木 一郎", start_time: "09:00", end_time: "17:00", work_location: "出荷場", work_task: "在庫確認", is_day_off: false, note: null },
  { id: "demo-7", work_date: toLocalDateString(addDays(today, 2)), employee_name: "田中 太郎", start_time: null, end_time: null, work_location: null, work_task: null, is_day_off: true, note: "公休" },
];

export type UserRole = "admin" | "employee";

export type Profile = {
  id: string;
  display_name: string;
  role: UserRole;
};

export type WorkSchedule = {
  id: string;
  work_date: string;
  employee_name: string;
  start_time: string | null;
  end_time: string | null;
  work_location: string | null;
  work_task: string | null;
  is_day_off: boolean;
  note: string | null;
  created_at?: string;
  updated_at?: string;
};

export type ScheduleInput = Omit<WorkSchedule, "id" | "created_at" | "updated_at">;

import { Clock3, MapPin, Sprout } from "lucide-react";
import { shortTime } from "@/lib/date";
import type { WorkSchedule } from "@/lib/types";

export function ScheduleCard({ schedule }: { schedule: WorkSchedule }) {
  if (schedule.is_day_off) {
    return <article className="schedule-card day-off-card"><div className="card-topline"><h3>{schedule.employee_name}</h3><div className="off-badge">休み</div></div>{schedule.note && <p className="note">連絡：{schedule.note}</p>}</article>;
  }
  return (
    <article className="schedule-card">
      <div className="card-topline">
        <h3>{schedule.employee_name}</h3>
        <div className="time-badge">
          <Clock3 size={15} aria-hidden />
          {shortTime(schedule.start_time!)}–{shortTime(schedule.end_time!)}
        </div>
      </div>
      <div className="schedule-detail location-detail">
        <MapPin size={19} aria-hidden />
        <div><span>開始場所</span><strong>{schedule.work_location}</strong></div>
      </div>
      <div className="schedule-detail">
        <Sprout size={19} aria-hidden />
        <div><span>作業内容</span><strong>{schedule.work_task}</strong></div>
      </div>
      {schedule.note && <p className="note">連絡：{schedule.note}</p>}
    </article>
  );
}

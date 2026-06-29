"use client";

import { useEffect, useState } from "react";
import { CalendarDays, X } from "lucide-react";
import type { ScheduleInput, WorkSchedule } from "@/lib/types";

const empty: ScheduleInput = { work_date: "", employee_name: "", start_time: "08:00", end_time: "17:00", work_location: "", work_task: "", note: "", is_day_off: false };

export function ScheduleForm({ initial, defaultDate, minDate, maxDate, onSave, onClose, saving }: {
  initial: WorkSchedule | null; defaultDate: string; minDate: string; maxDate: string;
  onSave: (value: ScheduleInput) => Promise<void>; onClose: () => void; saving: boolean;
}) {
  const [form, setForm] = useState<ScheduleInput>({ ...empty, work_date: defaultDate });

  useEffect(() => {
    setForm(initial ? {
      work_date: initial.work_date, employee_name: initial.employee_name,
      start_time: initial.start_time?.slice(0, 5) ?? "08:00", end_time: initial.end_time?.slice(0, 5) ?? "17:00",
      work_location: initial.work_location ?? "", work_task: initial.work_task ?? "", note: initial.note ?? "", is_day_off: initial.is_day_off,
    } : { ...empty, work_date: defaultDate });
  }, [initial, defaultDate]);

  const update = (key: keyof ScheduleInput, value: string | boolean | null) => setForm((prev) => ({ ...prev, [key]: value }));
  const submitValue = (): ScheduleInput => form.is_day_off ? { ...form, start_time: null, end_time: null, work_location: null, work_task: null } : form;

  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
      <div className="modal-header"><div className="modal-title-icon"><CalendarDays size={22} /></div><div><p>勤務予定</p><h2 id="form-title">{initial ? "予定を編集" : "新しい予定を登録"}</h2></div><button className="icon-button" onClick={onClose} aria-label="閉じる"><X size={22} /></button></div>
      <form onSubmit={(e) => { e.preventDefault(); void onSave(submitValue()); }}>
        <div className="form-grid">
          <label className="full">勤務日<input required type="date" min={minDate} max={maxDate} value={form.work_date} onChange={(e) => update("work_date", e.target.value)} /></label>
          <label className="full">従業員名<input required placeholder="例：田中 太郎" value={form.employee_name} onChange={(e) => update("employee_name", e.target.value)} /></label>
          <label className="full day-off-toggle"><input type="checkbox" checked={form.is_day_off} onChange={(e) => update("is_day_off", e.target.checked)} /><span>この日は休み</span></label>
          {!form.is_day_off && <>
            <label>開始時刻<input required type="time" value={form.start_time ?? ""} onChange={(e) => update("start_time", e.target.value)} /></label>
            <label>終了時刻<input required type="time" value={form.end_time ?? ""} onChange={(e) => update("end_time", e.target.value)} /></label>
            <label className="full">開始場所<input required placeholder="例：第一ハウス" value={form.work_location ?? ""} onChange={(e) => update("work_location", e.target.value)} /></label>
            <label className="full">作業内容<input required placeholder="例：トマトの収穫・選果" value={form.work_task ?? ""} onChange={(e) => update("work_task", e.target.value)} /></label>
          </>}
          <label className="full">連絡事項（任意）<textarea rows={3} placeholder="持ち物や注意事項など" value={form.note ?? ""} onChange={(e) => update("note", e.target.value)} /></label>
        </div>
        <div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>キャンセル</button><button type="submit" className="button primary" disabled={saving}>{saving ? "保存中…" : initial ? "変更を保存" : "予定を登録"}</button></div>
      </form>
    </section>
  </div>;
}

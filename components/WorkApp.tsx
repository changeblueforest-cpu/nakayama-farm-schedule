"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, ClipboardList, MapPin, Pencil, Plus, Sprout, Trash2, UserRound } from "lucide-react";
import { ScheduleCard } from "./ScheduleCard";
import { ScheduleForm } from "./ScheduleForm";
import { addDays, addMonths, formatJapaneseDate, shortTime, toLocalDateString } from "@/lib/date";
import { demoSchedules } from "@/lib/demo";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { ScheduleInput, WorkSchedule } from "@/lib/types";

const today = toLocalDateString();
const maxDate = toLocalDateString(addMonths(new Date(), 2));

export function WorkApp({ mode }: { mode: "staff" | "admin" }) {
  const [selectedDate, setSelectedDate] = useState(today);
  const [schedules, setSchedules] = useState<WorkSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WorkSchedule | null>(null);
  const [saving, setSaving] = useState(false);
  const touchStart = useRef<number | null>(null);

  const loadSchedules = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) { setSchedules(demoSchedules); setLoading(false); return; }
    const { data, error: queryError } = await supabase.from("work_schedules").select("*").gte("work_date", today).lte("work_date", maxDate).order("work_date").order("start_time");
    if (queryError) setError(queryError.message); else setSchedules(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { void loadSchedules(); }, [loadSchedules]);

  const visible = useMemo(() => schedules.filter((s) => s.work_date === selectedDate).sort((a, b) => {
    if (a.is_day_off !== b.is_day_off) return a.is_day_off ? 1 : -1;
    return (a.start_time ?? "99:99").localeCompare(b.start_time ?? "99:99");
  }), [schedules, selectedDate]);

  function moveDay(days: number) {
    const [y, m, d] = selectedDate.split("-").map(Number);
    const next = toLocalDateString(addDays(new Date(y, m - 1, d), days));
    if (next >= today && next <= maxDate) setSelectedDate(next);
  }

  function finishSwipe(x: number) {
    if (touchStart.current === null) return;
    const distance = x - touchStart.current;
    if (Math.abs(distance) > 55) moveDay(distance < 0 ? 1 : -1);
    touchStart.current = null;
  }

  async function saveSchedule(value: ScheduleInput) {
    setSaving(true); setError("");
    try {
      const supabase = getSupabase();
      if (!supabase) {
        if (editing) setSchedules((list) => list.map((s) => s.id === editing.id ? { ...s, ...value } : s));
        else setSchedules((list) => [...list, { ...value, id: crypto.randomUUID() }]);
      } else {
        const result = editing ? await supabase.from("work_schedules").update(value).eq("id", editing.id) : await supabase.from("work_schedules").insert(value);
        if (result.error) throw result.error;
        await loadSchedules();
      }
      setSelectedDate(value.work_date); setFormOpen(false); setEditing(null);
    } catch (e) { setError(e instanceof Error ? e.message : "保存できませんでした"); }
    finally { setSaving(false); }
  }

  async function deleteSchedule(schedule: WorkSchedule) {
    if (!window.confirm(`${schedule.employee_name}さんの予定を削除しますか？`)) return;
    const supabase = getSupabase();
    if (supabase) { const { error: e } = await supabase.from("work_schedules").delete().eq("id", schedule.id); if (e) { setError(e.message); return; } }
    setSchedules((list) => list.filter((item) => item.id !== schedule.id));
  }

  if (loading) return <div className="loading-screen"><div className="brand-mark"><Sprout /></div><p>予定を読み込んでいます…</p></div>;

  return <main>
    <header className="app-header"><div className="header-inner"><Link href="/staff" className="brand"><div className="brand-mark"><Sprout /></div><div><strong>中山農場</strong><span>勤務・配置管理</span></div></Link><div className="header-mode"><span>{mode === "admin" ? "管理者用" : "従業員用"}</span>{mode === "admin" && <Link href="/staff">従業員画面を見る</Link>}</div></div></header>
    <div className="page-shell">
      <section className="welcome-row"><div><p className="eyebrow">{mode === "admin" ? "SCHEDULE MANAGEMENT" : "FARM SCHEDULE"}</p><h1>{mode === "admin" ? "勤務予定の管理" : "みんなの勤務予定"}</h1><p>{mode === "admin" ? "本日から2か月先までの予定を登録・編集できます。" : "日付を選ぶか、予定表を左右にスワイプしてください。"}</p></div>{mode === "admin" && <button className="button primary add-button" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={20} />予定を登録</button>}</section>
      {!isSupabaseConfigured && <div className="demo-banner">デモモードで表示中です。Supabaseを接続するとデータが保存されます。</div>}
      {error && <div className="error-banner">{error}</div>}

      <section className="date-navigator" aria-label="表示日を選択">
        <button onClick={() => moveDay(-1)} disabled={selectedDate === today} aria-label="前の日"><ChevronLeft /></button>
        <label><span>表示する日</span><input type="date" min={today} max={maxDate} value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} /></label>
        <button onClick={() => moveDay(1)} disabled={selectedDate === maxDate} aria-label="次の日"><ChevronRight /></button>
      </section>

      <section className="list-section swipe-area" onTouchStart={(e) => { touchStart.current = e.touches[0].clientX; }} onTouchEnd={(e) => finishSwipe(e.changedTouches[0].clientX)}>
        <div className="section-heading"><div className="date-icon"><CalendarDays size={21} /></div><div><h2>{selectedDate === today ? "今日・" : ""}{formatJapaneseDate(selectedDate)}</h2><p>出勤 {visible.filter((s) => !s.is_day_off).length}名・休み {visible.filter((s) => s.is_day_off).length}名</p></div></div>
        {visible.length === 0 ? <div className="empty-state"><CalendarDays size={34} /><h3>予定はまだ登録されていません</h3><p>この日の勤務・休みの登録はありません。</p>{mode === "admin" && <button className="text-button" onClick={() => setFormOpen(true)}>予定を登録する <ChevronRight size={17} /></button>}</div>
        : mode === "admin" ? <div className="admin-list">{visible.map((s) => <AdminRow key={s.id} schedule={s} onEdit={() => { setEditing(s); setFormOpen(true); }} onDelete={() => void deleteSchedule(s)} />)}</div>
        : <div className="schedule-grid">{visible.map((s) => <ScheduleCard key={s.id} schedule={s} />)}</div>}
        {mode === "staff" && <p className="swipe-hint"><ChevronLeft size={14} /> 左右にスワイプして日付を移動 <ChevronRight size={14} /></p>}
      </section>
      <footer><Sprout size={17} /> 中山農場 勤務・配置管理</footer>
    </div>
    {formOpen && <ScheduleForm initial={editing} defaultDate={selectedDate} minDate={today} maxDate={maxDate} onSave={saveSchedule} onClose={() => { setFormOpen(false); setEditing(null); }} saving={saving} />}
  </main>;
}

function AdminRow({ schedule, onEdit, onDelete }: { schedule: WorkSchedule; onEdit: () => void; onDelete: () => void }) {
  return <article className={`admin-row ${schedule.is_day_off ? "is-off" : ""}`}><div className="avatar"><UserRound size={21} /></div><div className="admin-person"><strong>{schedule.employee_name}</strong><span>{schedule.is_day_off ? "休み" : `${shortTime(schedule.start_time!)}–${shortTime(schedule.end_time!)}`}</span></div><div className="admin-info">{schedule.is_day_off ? <span className="off-label">休暇・公休</span> : <><span><MapPin size={16} />{schedule.work_location}</span><span><ClipboardList size={16} />{schedule.work_task}</span></>}</div><div className="row-actions"><button onClick={onEdit} aria-label={`${schedule.employee_name}の予定を編集`}><Pencil size={18} /></button><button className="delete" onClick={onDelete} aria-label={`${schedule.employee_name}の予定を削除`}><Trash2 size={18} /></button></div></article>;
}

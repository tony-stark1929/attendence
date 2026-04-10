'use client';

import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getMembers, getRecords, getMemberAttendancePercent, deleteRecordByDate, avatarColor, Member, DailyRecord } from '@/lib/store';
import { ArrowLeft, Calendar, TrendingUp, Trash2 } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function HistoryPage() {
  const router = useRouter();
  const [members, setMembers]   = useState<Member[]>([]);
  const [records, setRecords]   = useState<DailyRecord[]>([]);
  const [view, setView]         = useState<'calendar' | 'member'>('calendar');
  const [loading, setLoading]  = useState(true);
  const [attendancePercents, setAttendancePercents] = useState<Record<string, number>>({});

  useEffect(() => {
    async function loadData() {
      try {
        const [m, r] = await Promise.all([getMembers(), getRecords()]);
        setMembers(m);
        setRecords(r.sort((a, b) => b.date.localeCompare(a.date)));

        // Load attendance percentages for all members
        const percents: Record<string, number> = {};
        for (const member of m) {
          percents[member._id] = await getMemberAttendancePercent(member._id);
        }
        setAttendancePercents(percents);
      } catch (error) {
        console.error('Failed to load history data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  async function handleDeleteDate(date: string) {
    if (!confirm(`Delete all attendance records for ${format(parseISO(date), 'MMMM d, yyyy')}?`)) return;
    try {
      await deleteRecordByDate(date);
      setRecords(prev => prev.filter(r => r.date !== date));
    } catch (error) {
      alert('Failed to delete records. Please try again.');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading attendance history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <nav className="bg-cyan-50/90 dark:bg-slate-950/90 border border-transparent dark:border-slate-800 px-4 py-3 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-slate-500 dark:text-slate-300 hover:text-slate-700 dark:hover:text-slate-100 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-semibold text-slate-900 dark:text-slate-100">Attendance History</h1>
        </div>
        <ThemeToggle />
      </nav>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* View toggle */}
        <div className="flex bg-cyan-50/85 dark:bg-slate-800 rounded-3xl p-1 mb-6 w-fit shadow-sm ring-1 ring-cyan-200/70 dark:ring-slate-700/70">
          {(['calendar', 'member'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                view === v ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {v === 'calendar' ? <Calendar className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
              {v === 'calendar' ? 'By Date' : 'By Member'}
            </button>
          ))}
        </div>

        {records.length === 0 && (
          <div className="text-center py-16 text-slate-500 dark:text-slate-400">
            <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40 text-cyan-500" />
            <p className="text-sm">No records yet. Start marking attendance from the <Link href="/" className="text-cyan-600 dark:text-cyan-300 underline">home page</Link>.</p>
          </div>
        )}

        {/* BY DATE VIEW */}
        {view === 'calendar' && records.map(record => {
          const total   = members.length;
          const present = Object.values(record.statuses).filter(s => s === 'present').length;
          const absent  = Object.values(record.statuses).filter(s => s === 'absent').length;
          return (
            <div key={record.date} className="surface-card rounded-3xl p-4 mb-3 border border-slate-200/70 dark:border-slate-800/70">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">
                    {format(parseISO(record.date), 'EEEE, d MMMM yyyy')}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {present}/{total} present · {absent} absent
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    present === total ? 'bg-teal-100 text-teal-700' :
                    present >= total / 2 ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {Math.round((present / (total || 1)) * 100)}%
                  </div>
                  <button
                    onClick={() => handleDeleteDate(record.date)}
                    className="p-1.5 text-slate-400 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors dark:hover:bg-sky-900/40"
                    title="Delete this date's records"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {/* Mini member row */}
              <div className="flex flex-wrap gap-1.5">
                {members.map((m, idx) => {
                  const s = record.statuses[m._id] ?? 'pending';
                  const { bg, text } = avatarColor(idx);
                  return (
                    <div
                      key={m._id}
                      title={`${m.name}: ${s}`}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium relative flex-shrink-0 ${
                        s === 'present' ? 'ring-2 ring-teal-400' :
                        s === 'absent'  ? 'ring-2 ring-red-400 opacity-50' :
                        'opacity-30'
                      } ${m.photo ? '' : bg + ' ' + text}`}
                    >
                      {m.photo ? (
                        <img src={m.photo} alt={m.name} className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        m.emoji
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* BY MEMBER VIEW */}
        {view === 'member' && (
          <div className="space-y-3">
            {members.map((member, idx) => {
              const pct = attendancePercents[member._id] ?? 0;
              const { bg, text } = avatarColor(idx);
              const recentRecords = records.slice(0, 14);
              return (
                <div key={member._id} className="surface-card rounded-3xl p-4 border border-slate-200/70 dark:border-slate-800/70">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 ${member.photo ? '' : bg + ' ' + text}`}>
                      {member.photo ? (
                        <img src={member.photo} alt={member.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        member.emoji
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{member.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{pct}% attendance overall</div>
                    </div>
                    <div className={`text-sm font-semibold ${
                      pct >= 80 ? 'text-teal-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600'
                    }`}>{pct}%</div>
                  </div>
                  {/* Progress bar */}
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct >= 80 ? 'bg-teal-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {/* Last 14 days dots */}
                  <div className="flex gap-1 flex-wrap">
                    {recentRecords.map(r => {
                      const s = r.statuses[member._id] ?? 'pending';
                      return (
                        <div
                          key={r.date}
                          title={`${r.date}: ${s}`}
                          className={`w-4 h-4 rounded-sm ${
                            s === 'present' ? 'bg-teal-400' :
                            s === 'absent'  ? 'bg-sky-400' :
                            'bg-slate-200 dark:bg-slate-700'
                          }`}
                        />
                      );
                    })}
                    {recentRecords.length === 0 && <span className="text-xs text-slate-500 dark:text-slate-400">No data yet</span>}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">Last {recentRecords.length} days (green = present, red = absent)</div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

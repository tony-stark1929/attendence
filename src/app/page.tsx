'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  getMembers, getTodayRecord, updateStatus, getStreak, avatarColor,
  Member, AttendanceStatus,
} from '@/lib/store';
import { Users, BarChart2, Settings, CheckCircle2, XCircle, Clock } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

const today = format(new Date(), 'yyyy-MM-dd');
const todayLabel = format(new Date(), 'EEEE, d MMM yyyy');

export default function HomePage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [loading, setLoading] = useState(true);
  const [streaks, setStreaks] = useState<Record<string, number>>({});

  useEffect(() => {
    async function loadData() {
      try {
        const m = await getMembers();
        setMembers(m);
        const record = await getTodayRecord(today);
        setStatuses(record.statuses);

        // Load streaks for all members
        const streakData: Record<string, number> = {};
        for (const member of m) {
          streakData[member._id] = await getStreak(member._id);
        }
        setStreaks(streakData);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  async function cycleStatus(memberId: string) {
    const current = statuses[memberId] ?? 'pending';
    const next: AttendanceStatus =
      current === 'pending' ? 'present' : current === 'present' ? 'absent' : 'pending';
    setStatuses(prev => ({ ...prev, [memberId]: next }));
    try {
      await updateStatus(today, memberId, next);
    } catch (error) {
      console.error('Failed to update status:', error);
      // Revert on error
      setStatuses(prev => ({ ...prev, [memberId]: current }));
    }
  }

  const presentCount = Object.values(statuses).filter(s => s === 'present').length;
  const absentCount  = Object.values(statuses).filter(s => s === 'absent').length;
  const pendingCount = Object.values(statuses).filter(s => s === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Top nav */}
      <nav className="bg-cyan-50/90 dark:bg-slate-950/90 border border-transparent dark:border-slate-800 px-4 py-3 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-cyan-600 dark:text-cyan-300" />
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-lg">Cousin Group</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => router.push('/dashboard')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            <BarChart2 className="w-4 h-4" /> Dashboard
          </button>
          <button onClick={() => router.push('/history')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            <BarChart2 className="w-4 h-4" /> History
          </button>
          <button onClick={() => router.push('/settings')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            <Settings className="w-4 h-4" /> Members
          </button>
          <ThemeToggle />
        </div>
      </nav>

      <main className="relative overflow-hidden max-w-2xl mx-auto px-4 py-6">
        <div className="pointer-events-none absolute -left-10 top-8 hidden w-40 h-40 rounded-full bg-cyan-200/50 blur-3xl shimmer-glow lg:block floating-blob" />
        <div className="pointer-events-none absolute right-0 top-24 hidden w-44 h-44 rounded-full bg-blue-200/35 blur-3xl floating-blob lg:block" />
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Today's Attendance</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{todayLabel}</p>
          </div>
          <span className="text-xs bg-cyan-100/90 text-cyan-700 border border-cyan-200 px-3 py-1 rounded-full font-medium shadow-sm">
            Daily Video Call
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total', value: members.length, color: 'text-slate-900', bg: 'bg-slate-100 dark:bg-slate-800' },
            { label: 'Present', value: presentCount, color: 'text-cyan-700', bg: 'bg-cyan-50 dark:bg-cyan-950/50' },
            { label: 'Absent',  value: absentCount,  color: 'text-sky-700',  bg: 'bg-sky-50 dark:bg-sky-950/50' },
            { label: 'Pending', value: pendingCount, color: 'text-violet-700', bg: 'bg-violet-50 dark:bg-violet-950/50' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-3xl p-4 text-center surface-card shadow-sm border border-slate-200/80 dark:border-slate-800/80`}> 
              <div className={`text-2xl font-semibold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        {members.length > 0 && (
          <div className="mb-6 surface-card border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
              <span>Attendance progress</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{Math.round((presentCount / members.length) * 100)}%</span>
            </div>
            <div className="h-3 bg-slate-200/80 dark:bg-slate-800/70 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${(presentCount / members.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Member cards */}
        <div className="space-y-2">
          {members.length === 0 && (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-40 text-cyan-500" />
              <p className="text-sm">No members yet. <Link href="/settings" className="text-cyan-600 dark:text-cyan-300 underline">Add members →</Link></p>
            </div>
          )}
          {members.map((member, idx) => {
            const status = statuses[member._id] ?? 'pending';
            const streak = streaks[member._id] ?? 0;
            const { bg, text } = avatarColor(idx);
            return (
              <div
                key={member._id}
                className="surface-card rounded-3xl border border-slate-200/70 dark:border-slate-800/70 px-4 py-3 flex items-center gap-3 transition-all hover:shadow-xl"
              >
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 ${member.photo ? '' : bg + ' ' + text}`}>
                  {member.photo ? (
                    <img src={member.photo} alt={member.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    member.emoji
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-900 dark:text-slate-100 text-sm">{member.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {streak > 0 ? `🔥 ${streak} day streak` : 'No streak yet'}
                  </div>
                </div>

                {/* Status toggle */}
                <button
                  onClick={() => cycleStatus(member._id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-95 ${
                    status === 'present'
                      ? 'bg-teal-100 text-teal-700 hover:bg-teal-200'
                      : status === 'absent'
                      ? 'bg-sky-100 text-sky-700 hover:bg-sky-200 dark:bg-sky-900 dark:text-sky-200 dark:hover:bg-sky-800'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {status === 'present' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {status === 'absent'  && <XCircle      className="w-3.5 h-3.5" />}
                  {status === 'pending' && <Clock        className="w-3.5 h-3.5" />}
                  {status === 'present' ? 'Present' : status === 'absent' ? 'Absent' : 'Pending'}
                </button>
              </div>
            );
          })}
        </div>

        {members.length > 0 && (
          <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
            Tap a member's status button to toggle: Pending → Present → Absent
          </p>
        )}
      </main>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getMembers, getTodayRecord, avatarColor, Member, AttendanceStatus } from '@/lib/store';
import { ArrowLeft, CheckCircle2, XCircle, Clock, BarChart3 } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

const today = format(new Date(), 'yyyy-MM-dd');
const todayLabel = format(new Date(), 'EEEE, d MMM yyyy');

export default function DashboardPage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const m = await getMembers();
        setMembers(m);
        const record = await getTodayRecord(today);
        setStatuses(record.statuses);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const presentCount = Object.values(statuses).filter(s => s === 'present').length;
  const absentCount = Object.values(statuses).filter(s => s === 'absent').length;
  const pendingCount = Object.values(statuses).filter(s => s === 'pending').length;
  const totalMembers = members.length;

  const presentPercentage = totalMembers > 0 ? Math.round((presentCount / totalMembers) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-slate-100 to-slate-200 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <div className="bg-cyan-50/90 dark:bg-slate-950/90 border border-transparent dark:border-slate-800 sticky top-0 z-10 shadow-sm backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-slate-500 dark:text-slate-300 hover:text-slate-700 dark:hover:text-slate-100 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Attendance Dashboard</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{todayLabel}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-right">
              <div className="text-2xl font-bold text-cyan-700 dark:text-cyan-300">{presentPercentage}%</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Present Today</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
            <p className="text-slate-500 dark:text-slate-400 mt-3">Loading attendance data...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="surface-card rounded-3xl p-4 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Total Members</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">{totalMembers}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                </div>
              </div>

              <div className="surface-card rounded-3xl p-4 border border-teal-200/80 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-teal-600 uppercase font-semibold">Present</p>
                    <p className="text-3xl font-bold text-teal-600 mt-1">{presentCount}</p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-teal-400" />
                </div>
              </div>

              <div className="surface-card rounded-3xl p-4 border border-red-200/80 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-red-600 uppercase font-semibold">Absent</p>
                    <p className="text-3xl font-bold text-red-600 mt-1">{absentCount}</p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-400" />
                </div>
              </div>

              <div className="surface-card rounded-3xl p-4 border border-amber-200/80 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-amber-600 uppercase font-semibold">Pending</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{pendingCount}</p>
                  </div>
                  <Clock className="w-8 h-8 text-amber-400" />
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="surface-card rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-sm mb-8">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">Attendance Progress</h3>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{presentCount} / {totalMembers}</span>
              </div>
              <div className="w-full h-3 bg-slate-200/80 dark:bg-slate-800/70 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                  style={{ width: `${presentPercentage}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {presentPercentage === 100
                  ? '🎉 Everyone is present!'
                  : presentPercentage >= 80
                  ? '✅ Great attendance!'
                  : presentPercentage >= 50
                  ? '⏳ More than half present'
                  : '⚠️ Low attendance'}
              </p>
            </div>

            {/* Members List */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">Today's Attendance</h2>
              {members.length === 0 ? (
                <div className="text-center py-12 surface-card rounded-3xl border border-slate-200/70 dark:border-slate-800/70">
                  <p className="text-slate-500 dark:text-slate-400">No members found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((member, idx) => {
                    const status = statuses[member._id] ?? 'pending';
                    const { bg, text } = avatarColor(idx);

                    const statusConfig = {
                      present: {
                        bg: 'bg-teal-50',
                        border: 'border-teal-200',
                        icon: <CheckCircle2 className="w-5 h-5 text-teal-600" />,
                        badge: 'bg-teal-100 text-teal-800',
                        label: 'Present',
                      },
                      absent: {
                        bg: 'bg-red-50',
                        border: 'border-red-200',
                        icon: <XCircle className="w-5 h-5 text-red-600" />,
                        badge: 'bg-red-100 text-red-800',
                        label: 'Absent',
                      },
                      pending: {
                        bg: 'bg-amber-50',
                        border: 'border-amber-200',
                        icon: <Clock className="w-5 h-5 text-amber-600" />,
                        badge: 'bg-amber-100 text-amber-800',
                        label: 'Pending',
                      },
                    };

                    const config = statusConfig[status];

                    return (
                      <div
                        key={member._id}
                        className={`${config.bg} border ${config.border} rounded-xl px-4 py-4 flex items-center gap-4 transition-all hover:shadow-md`}
                      >
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                          {member.photo ? (
                            <img
                              src={member.photo}
                              alt={member.name}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${bg} ${text}`}>
                              {member.emoji}
                            </div>
                          )}
                        </div>

                        {/* Member Info */}
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900 dark:text-slate-100">{member.name}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Member since {new Date(member.createdAt).toLocaleDateString()}</p>
                        </div>

                        {/* Status Badge and Icon */}
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${config.badge}`}>
                            {config.label}
                          </span>
                          {config.icon}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Note */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-4 text-center text-sm text-blue-700">
              <p>📊 This is a read-only dashboard. To mark attendance or manage members, visit the <Link href="/" className="font-semibold underline">attendance page</Link>.</p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
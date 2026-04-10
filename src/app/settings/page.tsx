'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getMembers, addMember, removeMember, updateMemberPhoto, deleteAllRecords, avatarColor, Member } from '@/lib/store';
import { ArrowLeft, Plus, Trash2, Users, Camera, AlertTriangle } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function SettingsPage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName]       = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(true);
  const [uploadingPhotoId, setUploadingPhotoId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    async function loadMembers() {
      try {
        const m = await getMembers();
        setMembers(m);
      } catch (error) {
        console.error('Failed to load members:', error);
      } finally {
        setLoading(false);
      }
    }
    loadMembers();
  }, []);

  async function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) { setError('Please enter a name.'); return; }
    if (members.find(m => m.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('Member already exists.'); return;
    }
    try {
      const updated = await addMember(trimmed);
      setMembers(updated);
      setName('');
      setError('');
    } catch (error) {
      setError('Failed to add member. Please try again.');
    }
  }

  async function handleRemove(id: string) {
    if (!confirm('Remove this member? Their attendance history will remain.')) return;
    try {
      const updated = await removeMember(id);
      setMembers(updated);
    } catch (error) {
      alert('Failed to remove member. Please try again.');
    }
  }

  async function handlePhotoUpload(memberId: string, event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingPhotoId(memberId);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const photoData = e.target?.result as string;
        try {
          await updateMemberPhoto(memberId, photoData);
          const updated = await getMembers();
          setMembers(updated);
        } catch (err) {
          alert('Failed to upload photo. Please try again.');
        } finally {
          setUploadingPhotoId(null);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert('Failed to process photo. Please try again.');
      setUploadingPhotoId(null);
    }
  }

  async function handleDeleteAllHistory() {
    if (!confirm('Are you sure you want to delete ALL attendance history? This cannot be undone!')) return;
    try {
      const deleted = await deleteAllRecords();
      alert(`Deleted ${deleted} attendance records.`);
      setDeleteConfirm(false);
    } catch (error) {
      alert('Failed to delete history. Please try again.');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600 mb-3"></div>
          <p className="text-slate-500 dark:text-slate-400">Loading members...</p>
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
          <h1 className="font-semibold text-slate-900 dark:text-slate-100">Manage Members</h1>
        </div>
        <ThemeToggle />
      </nav>

      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Add member */}
        <div className="surface-card rounded-3xl border border-slate-200/70 dark:border-slate-800/70 p-4 mb-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">Add New Member</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              placeholder="Enter cousin's name"
              className="flex-1 border border-slate-300/80 rounded-lg px-3 py-2 text-sm outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 transition-all bg-white/90 dark:bg-slate-900"
            />
            <button
              onClick={handleAdd}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        </div>

        {/* Members list */}
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-cyan-600 dark:text-cyan-300" /> All Members ({members.length})
          </h2>
          {members.length === 0 && (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400 text-sm">
              No members yet. Add your first cousin above!
            </div>
          )}
          <div className="space-y-2">
            {members.map((member, idx) => {
              const { bg, text } = avatarColor(idx);
              return (
                <div key={member._id} className="surface-card rounded-3xl border border-slate-200/70 dark:border-slate-800/70 px-4 py-3 flex items-center gap-3">
                  <div className="relative group">
                    {member.photo ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium ${bg} ${text}`}>
                        {member.emoji}
                      </div>
                    )}
                    <label className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                      <Camera className="w-4 h-4 text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(member._id, e)}
                        disabled={uploadingPhotoId === member._id}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <span className="flex-1 text-sm font-medium text-slate-900 dark:text-slate-100">{member.name}</span>
                  <button
                    onClick={() => handleRemove(member._id)}
                    className="p-1.5 text-slate-400 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors dark:hover:bg-sky-900/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 surface-card border border-slate-200/70 dark:border-slate-800/70 rounded-xl p-4 text-xs text-slate-700 dark:text-slate-300 bg-cyan-50 dark:bg-slate-900/90">
          <strong>Note:</strong> All data is stored in MongoDB database. To manage your attendance data, use the options above to delete history or manage members.
        </div>

        {/* History Management */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-1.5">
            <Trash2 className="w-4 h-4 text-cyan-600 dark:text-cyan-300" /> History Management
          </h2>
          {!deleteConfirm ? (
            <button
              onClick={() => setDeleteConfirm(true)}
              className="w-full bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl px-4 py-3 text-sm font-medium text-red-600 flex items-center justify-center gap-2 transition-colors"
            >
              <AlertTriangle className="w-4 h-4" /> Clear All Attendance History
            </button>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm text-red-700 mb-3">
                <strong>Warning:</strong> This will permanently delete all attendance records. This action cannot be undone!
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleDeleteAllHistory}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Delete All History
                </button>
                <button
                  onClick={() => setDeleteConfirm(false)}
                  className="flex-1 bg-slate-300 hover:bg-slate-400 text-slate-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

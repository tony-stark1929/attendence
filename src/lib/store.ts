export type AttendanceStatus = 'present' | 'absent' | 'pending';

export interface Member {
  _id: string;
  name: string;
  emoji: string;
  photo?: string;
  createdAt: string;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  statuses: Record<string, AttendanceStatus>;
}

export const DEFAULT_MEMBERS: Omit<Member, '_id' | 'createdAt'>[] = [
  { name: 'Raj Kumar',   emoji: 'RK' },
  { name: 'Priya Modi',  emoji: 'PM' },
  { name: 'Amit Shah',   emoji: 'AS' },
  { name: 'Neha Desai',  emoji: 'ND' },
  { name: 'Sonal Patel', emoji: 'SP' },
  { name: 'Vijay Rao',   emoji: 'VR' },
];

// ── API Helper Functions ──────────────────────────────────
async function apiRequest(endpoint: string, options?: RequestInit) {
  const response = await fetch(endpoint, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Include cookies for authentication
    ...options,
  });
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'API request failed');
  }
  return data.data;
}

// ── Members ──────────────────────────────────────────────
export async function getMembers(): Promise<Member[]> {
  try {
    return await apiRequest('/api/members');
  } catch (error) {
    console.error('Failed to fetch members:', error);
    return [];
  }
}

export async function addMember(name: string): Promise<Member[]> {
  try {
    await apiRequest('/api/members', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    return await getMembers();
  } catch (error) {
    console.error('Failed to add member:', error);
    return await getMembers();
  }
}

export async function removeMember(id: string): Promise<Member[]> {
  try {
    await apiRequest(`/api/members/${id}`, { method: 'DELETE' });
    return await getMembers();
  } catch (error) {
    console.error('Failed to remove member:', error);
    return await getMembers();
  }
}

// ── Records ──────────────────────────────────────────────
export async function getRecords(): Promise<DailyRecord[]> {
  try {
    return await apiRequest('/api/records');
  } catch (error) {
    console.error('Failed to fetch records:', error);
    return [];
  }
}

export async function getTodayRecord(date: string): Promise<DailyRecord> {
  const records = await getRecords();
  const existing = records.find(r => r.date === date);
  if (existing) return existing;

  const members = await getMembers();
  const statuses: Record<string, AttendanceStatus> = {};
  members.forEach(m => { statuses[m._id] = 'pending'; });
  return { date, statuses };
}

export async function updateStatus(date: string, memberId: string, status: AttendanceStatus): Promise<void> {
  try {
    await apiRequest('/api/records', {
      method: 'POST',
      body: JSON.stringify({ date, memberId, status }),
    });
  } catch (error) {
    console.error('Failed to update status:', error);
  }
}

// ── Stats ────────────────────────────────────────────────
export async function getStreak(memberId: string): Promise<number> {
  try {
    const records = await getRecords();
    const sortedRecords = records.sort((a, b) => b.date.localeCompare(a.date));
    let streak = 0;
    for (const record of sortedRecords) {
      if (record.statuses[memberId] === 'present') streak++;
      else if (record.statuses[memberId] === 'absent') break;
    }
    return streak;
  } catch (error) {
    console.error('Failed to get streak:', error);
    return 0;
  }
}

export async function getMemberAttendancePercent(memberId: string): Promise<number> {
  try {
    const records = await getRecords();
    if (records.length === 0) return 0;

    const presentCount = records.reduce((count, record) => {
      return count + (record.statuses[memberId] === 'present' ? 1 : 0);
    }, 0);

    const totalCount = records.reduce((count, record) => {
      return count + (record.statuses[memberId] !== 'pending' ? 1 : 0);
    }, 0);

    return totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;
  } catch (error) {
    console.error('Failed to get attendance percent:', error);
    return 0;
  }
}

// ── Utility Functions ────────────────────────────────────
export function avatarColor(idx: number) {
  const colors = [
    { bg: 'bg-purple-100', text: 'text-purple-800' },
    { bg: 'bg-teal-100',   text: 'text-teal-800' },
    { bg: 'bg-blue-100',   text: 'text-blue-800' },
    { bg: 'bg-amber-100',  text: 'text-amber-800' },
    { bg: 'bg-pink-100',   text: 'text-pink-800' },
    { bg: 'bg-green-100',  text: 'text-green-800' },
  ];
  return colors[idx % colors.length];
}

// ── Authentication ──────────────────────────────────────
export interface AuthUser {
  userId: string;
  username: string;
  role: string;
}

export async function verifyAuth(): Promise<AuthUser | null> {
  try {
    const response = await fetch('/api/auth/verify', {
      credentials: 'include', // Include cookies for authentication
    });
    const data = await response.json();
    if (data.success && data.authenticated) {
      return data.data;
    }
    return null;
  } catch (error) {
    console.error('Failed to verify auth:', error);
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include', // Include cookies for authentication
    });
  } catch (error) {
    console.error('Failed to logout:', error);
  }
}

// ── Photo Upload ─────────────────────────────────────────
export async function updateMemberPhoto(memberId: string, photoData: string): Promise<Member> {
  try {
    const response = await fetch(`/api/members/${memberId}/photo`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include', // Include cookies for authentication
      body: JSON.stringify({ photo: photoData }),
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'Failed to update photo');
    }
    return data.data;
  } catch (error) {
    console.error('Failed to update member photo:', error);
    throw error;
  }
}

// ── History Deletion ─────────────────────────────────────
export async function deleteRecord(recordId: string): Promise<void> {
  try {
    await apiRequest(`/api/records/delete?id=${recordId}`, { method: 'DELETE' });
  } catch (error) {
    console.error('Failed to delete record:', error);
    throw error;
  }
}

export async function deleteRecordByDate(date: string): Promise<number> {
  try {
    const data = await apiRequest(`/api/records/delete?date=${date}`, { method: 'DELETE' });
    return data.deletedCount || 0;
  } catch (error) {
    console.error('Failed to delete records for date:', error);
    throw error;
  }
}

export async function deleteRecordByMember(memberId: string): Promise<number> {
  try {
    const data = await apiRequest(`/api/records/delete?memberId=${memberId}`, { method: 'DELETE' });
    return data.deletedCount || 0;
  } catch (error) {
    console.error('Failed to delete member records:', error);
    throw error;
  }
}

export async function deleteAllRecords(): Promise<number> {
  try {
    const data = await apiRequest(`/api/records/delete`, { method: 'DELETE' });
    return data.deletedCount || 0;
  } catch (error) {
    console.error('Failed to delete all records:', error);
    throw error;
  }
}

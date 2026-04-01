import React, { useEffect, useState } from 'react';
import { Shield, ChevronLeft, Users, FileText, CheckCircle, Search, Power } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AdminDashboard({ navigate }: { navigate: (route: string) => void }) {
  const [stats, setStats] = useState({ users: 0, posts: 0, community: 0 });
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const token = session.access_token;
      
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // API 호출 - 통계
      const statsRes = await fetch('http://127.0.0.1:5050/api/admin/stats', { headers });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // API 호출 - 사용자 목록
      const usersRes = await fetch('http://127.0.0.1:5050/api/admin/users', { headers });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('my')} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-600" />
            <h1 className="text-lg font-bold text-gray-900">관리자 대시보드</h1>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* 통계 요약표 */}
        <section>
          <h2 className="text-[15px] font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Search className="w-4 h-4 text-gray-500" /> 전체 현황
          </h2>
          {loading ? (
            <div className="grid grid-cols-3 gap-3 animate-pulse">
              {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>)}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                <Users className="w-6 h-6 text-blue-500 mb-1" />
                <span className="text-xl font-black text-gray-900">{stats.users}</span>
                <span className="text-[11px] text-gray-500 font-medium mt-1">총 사용자</span>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                <FileText className="w-6 h-6 text-orange-500 mb-1" />
                <span className="text-xl font-black text-gray-900">{stats.posts}</span>
                <span className="text-[11px] text-gray-500 font-medium mt-1">드립 레시피</span>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-500 mb-1" />
                <span className="text-xl font-black text-gray-900">{stats.community}</span>
                <span className="text-[11px] text-gray-500 font-medium mt-1">커뮤니티</span>
              </div>
            </div>
          )}
        </section>

        {/* 사용자 관리 목록 */}
        <section>
          <h2 className="text-[15px] font-bold text-gray-800 mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-500" /> 회원 목록
            </div>
            <span className="text-[12px] font-medium text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">{users.length}</span>
          </h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3 animate-pulse">
                {[1, 2, 3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg"></div>)}
              </div>
            ) : users.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-500">회원이 없습니다.</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {users.map((u: any) => (
                  <div key={u.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img 
                        src={u.avatar_url || `https://ui-avatars.com/api/?name=${u.username || 'U'}&background=random`} 
                        alt="avatar" 
                        className="w-10 h-10 rounded-full border border-gray-200 object-cover shrink-0" 
                      />
                      <div className="truncate">
                        <div className="font-bold text-[14px] text-gray-900">{u.username || '이름 없음'}</div>
                        <div className="text-[12px] text-gray-500 truncate" title={u.id}>ID: {u.id.substring(0, 8)}...</div>
                      </div>
                    </div>
                    <button className="shrink-0 ml-3 flex flex-col items-center p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                      <Power className="w-4 h-4" />
                      <span className="text-[10px] mt-1 font-medium">관리</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

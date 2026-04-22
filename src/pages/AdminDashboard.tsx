import React, { useEffect, useState } from 'react';
import { 
  Users, FileText, ChevronLeft, Power, 
  Trash2, Search, RefreshCcw, ShieldCheck,
  MessageCircle
} from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AdminDashboard({ navigate }: { navigate: (r: string) => void }) {
  const [activeTab, setActiveTab] = useState<'users' | 'posts' | 'community'>('users');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let res;
      if (activeTab === 'users') {
        res = await supabase.from('users_profile').select('*').order('created_at', { ascending: false });
      } else if (activeTab === 'posts') {
        res = await supabase.from('posts').select('*').order('created_at', { ascending: false });
      } else {
        res = await supabase.from('community_posts').select('*').order('created_at', { ascending: false });
      }
      
      if (res.error) throw res.error;
      setData(res.data || []);
    } catch (err) {
      console.error('Data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('정말로 삭제하시겠습니까?')) return;
    try {
      const table = activeTab === 'users' ? 'users_profile' : activeTab === 'posts' ? 'posts' : 'community_posts';
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      alert('삭제되었습니다.');
      fetchData();
    } catch (err) {
      alert('삭제 실패');
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  return (
    <div className="flex flex-col h-full bg-[#F3F4F6]">
      <div className="bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('home')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#E65C3D]" />
            <h1 className="text-xl font-bold tracking-tight text-gray-900">Admin Dashboard</h1>
          </div>
        </div>
        <button onClick={fetchData} className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
          <RefreshCcw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <div className="flex bg-gray-200 p-1 rounded-xl">
          {(['users', 'posts', 'community'] as const).map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-[14px] font-bold rounded-lg transition-all ${activeTab === tab ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
            >
              {tab === 'users' ? '사용자' : tab === 'posts' ? '드립노트' : '커뮤니티'}
            </button>
          ))}
        </div>

        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
          <div className="divide-y divide-gray-100">
            {loading ? (
              <div className="h-[400px] flex items-center justify-center flex-col gap-3">
                <RefreshCcw className="w-8 h-8 text-[#E65C3D] animate-spin" />
                <p className="text-gray-400 text-sm font-medium">데이터 로딩 중...</p>
              </div>
            ) : data.length === 0 ? (
              <div className="h-[400px] flex items-center justify-center text-gray-400">데이터가 없습니다.</div>
            ) : (
              data.map((item: any) => (
                <div key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3 overflow-hidden">
                    {activeTab === 'users' ? (
                      <img 
                        src={item.avatar_url || `https://ui-avatars.com/api/?name=${item.username || 'U'}&background=random`} 
                        className="w-10 h-10 rounded-full border border-gray-200 object-cover shrink-0" 
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                        {activeTab === 'posts' ? <FileText className="w-5 h-5 text-gray-400" /> : <MessageCircle className="w-5 h-5 text-gray-400" />}
                      </div>
                    )}
                    <div className="truncate flex-1">
                      <div className="font-bold text-[14px] text-gray-900 truncate">
                        {activeTab === 'users' ? (item.username || '이름없음') : 
                         activeTab === 'posts' ? (item.content || '내용없음') : 
                         (item.title || item.content || '제목없음')}
                      </div>
                      <div className="text-[12px] text-gray-500">
                        {new Date(item.created_at).toLocaleDateString()} • {activeTab === 'users' ? item.email : `ID: ${String(item.id).substring(0, 8)}`}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="shrink-0 p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

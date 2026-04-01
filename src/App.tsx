/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Home, FileText, PlusSquare, User, 
  Coffee, ChevronLeft, Search, MapPin, Phone, 
  Globe, Edit3, Image as ImageIcon, CheckCircle, 
  Circle, Heart, MessageCircle, Share2, Bookmark, 
  MoreHorizontal, X, Bell, Settings, ArrowLeft, LogIn,
  Loader2, AlertCircle, Shield, Sparkles
} from 'lucide-react';
import { auth } from './lib/supabase';
import { useAuth } from './context/AuthContext';
import AdminDashboard from './pages/AdminDashboard';

// --- MOCK DATA ---
const MOCK_POSTS = [
  {
    id: 1,
    author: { name: 'song_ping7', time: '3월 24일 오전 10:26', avatar: 'https://i.pravatar.cc/150?u=song' },
    images: [
      '/feed0.png',
      '/feed4.png'
    ],
    likes: 24,
    comments: 23,
    content: '상쾌한 아침, 좋아하는 원두를 내려서 여유있게 마시는 시작은 나의 그 어떤 루틴보다 나를 나답게 만드는 것 같다.',
    tags: ['#홈카페', '#v60', '#에티오피아', '#모닝커피'],
    location: { id: 1, name: '어니언 안국', address: '서울 종로구 계동길 5' },
    dripInfo: {
      method: ['하리오 V60', '칼리타 웨이브', '케멕스'],
      beans: [
        { name: '에티오피아 예가체프', desc: '워시드 • 꽃향, 시트러스', type: '하우스 로스트' },
        { name: '콜롬비아 후일라', desc: '내추럴 • 카라멜, 사과', type: '게스트 빈' }
      ]
    }
  },
  {
    id: 2,
    author: { name: 'coffee_lover', time: '3월 23일 오후 2:15', avatar: 'https://i.pravatar.cc/150?u=lover' },
    images: ['/feed5.png'],
    likes: 112,
    comments: 45,
    content: '새로 산 원두 테스트 중. 산미가 기분 좋게 올라오네요.',
    tags: ['#핸드드립', '#케냐AA'],
    location: null,
    dripInfo: null
  }
];

// --- COMPONENTS ---

function Logo({ className = "h-8" }: { className?: string }) {
  return (
    <div className={`flex items-center ${className}`}>
      {/* 전달해주신 첨부 파일 이미지를 logo.png 이름으로 public 폴더 안에 넣어주세요! */}
      <img src="/logo.png" alt="드립닷컴" className="h-full object-contain" onError={(e) => {
        // 이미지가 없을 때를 대비한 임시 글자 표시
        e.currentTarget.style.display = 'none';
        e.currentTarget.parentElement!.innerHTML = '<span style="font-weight: 900; font-size: 24px; letter-spacing: -1px; color: #231815;">드립닷컴. <span style="color: #6B4EFF;">☕</span></span>';
      }} />
    </div>
  );
}

function BottomNav({ route, navigate }: { route: string, navigate: (r: string) => void }) {
  // Helper to render local image icon or fallback to lucide icon
  const renderIcon = (imgName: string, FallbackIcon: any, extraFallback?: React.ReactNode) => (
    <div className="relative w-[26px] h-[26px] flex items-center justify-center">
      <img 
        src={`/${imgName}`} 
        alt="" 
        className="w-full h-full object-contain"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
          if (e.currentTarget.nextElementSibling) {
            (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
          }
        }}
      />
      <div className="hidden absolute inset-0 items-center justify-center w-full h-full">
        {extraFallback ? extraFallback : <FallbackIcon className="w-full h-full" strokeWidth={1.5} />}
      </div>
    </div>
  );

  return (
    <div className="flex justify-around items-center py-2 bg-white border-t border-gray-100 pb-safe">
      <button onClick={() => navigate('home')} className={`flex flex-col items-center gap-1 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded-lg ${route === 'home' ? 'text-black' : 'text-gray-400'}`}>
        {renderIcon('icon-home.png', Home)}
        <span className="text-[10px] font-medium">홈</span>
      </button>
      <button onClick={() => navigate('community')} className={`flex flex-col items-center gap-1 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded-lg ${route === 'community' ? 'text-black' : 'text-gray-400'}`}>
        {renderIcon('icon-content.png', MessageCircle, (
          <div className="relative w-full h-full">
            <MessageCircle className="w-[26px] h-[26px]" strokeWidth={1.5} />
            <span className="absolute top-[6px] left-[5px] text-[8px] font-bold">드립</span>
          </div>
        ))}
        <span className="text-[10px] font-medium">컨텐츠</span>
      </button>
      <button onClick={() => navigate('write-modal')} className="flex flex-col items-center gap-1 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded-lg text-gray-400">
        {renderIcon('icon-write.png', PlusSquare)}
        <span className="text-[10px] font-medium">글쓰기</span>
      </button>
      <button onClick={() => alert('AI 추천 준비중입니다.')} className={`flex flex-col items-center gap-1 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded-lg text-gray-400`}>
        {renderIcon('icon-ai.png', Sparkles)}
        <span className="text-[10px] font-medium">AI추천</span>
      </button>
      <button onClick={() => navigate('my')} className={`flex flex-col items-center gap-1 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded-lg ${route === 'my' ? 'text-black' : 'text-gray-400'}`}>
        {renderIcon('icon-my.png', User)}
        <span className="text-[10px] font-medium">MY</span>
      </button>
    </div>
  );
}

function PostCard({ post, navigate }: { key?: number | string, post: any, navigate: (r: string, p?: any) => void }) {
  return (
    <div className="bg-white pb-3 p-4">
      <div className="flex items-start gap-3">
        <img 
          src={post.author.avatar} 
          alt="" 
          className="w-10 h-10 rounded-full object-cover shrink-0" 
        />
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[15px] font-bold text-gray-900 leading-tight">{post.author.name}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{post.author.time}</p>
            </div>
            <button className="cursor-pointer hover:bg-gray-100 p-1 rounded-full text-gray-400">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          
          {/* Image Carousel */}
          <div className="relative w-full mb-3">
            {post.images.length === 1 ? (
              <div className="overflow-hidden rounded-[16px]">
                <img 
                  src={post.images[0]} 
                  alt="" 
                  className="w-full aspect-[4/3] object-cover rounded-[16px] shadow-sm border border-gray-50 bg-gray-50" 
                />
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory scrollbar-hide after:content-[''] after:w-[2px] after:shrink-0">
                {post.images.map((img: string, idx: number) => (
                  <img 
                    key={idx} 
                    src={img} 
                    alt="" 
                    className="w-[75%] aspect-square object-cover rounded-[16px] shadow-sm border border-gray-50 shrink-0 snap-start bg-gray-50" 
                  />
                ))}
              </div>
            )}
          </div>
          
          {/* Actions */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-1.5 text-[14px] font-medium text-gray-600 cursor-pointer hover:text-black py-1 px-1.5 -ml-1.5 rounded">
                <Heart className="w-[20px] h-[20px] text-red-500 fill-current" strokeWidth={1.5} /> 
                <span>{post.likes}</span>
              </button>
              <button className="flex items-center gap-1.5 text-[14px] font-medium text-gray-600 cursor-pointer hover:text-black py-1 px-1.5 rounded">
                <MessageCircle className="w-[20px] h-[20px]" strokeWidth={1.5} /> 
                <span>{post.comments}</span>
              </button>
              <button className="cursor-pointer p-1.5 text-gray-600 hover:text-black rounded">
                <Share2 className="w-[20px] h-[20px]" strokeWidth={1.5} />
              </button>
            </div>
            <button className="cursor-pointer p-1.5 text-gray-600 hover:text-black rounded">
              <Bookmark className="w-[20px] h-[20px]" strokeWidth={1.5} />
            </button>
          </div>

          {/* Content */}
          <div>
            <p className="text-[14px] text-gray-800 truncate leading-relaxed tracking-tight">
              {post.content}
            </p>
            {post.tags && post.tags.length > 0 && (
              <p className="text-[13px] text-[#E64A19] mt-1.5 tracking-tight">
                {post.tags.map((tag: string) => `#${tag}`).join(' ')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- PAGES ---

function LoginPage({ navigate }: { navigate: (r: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }
    if (password.length < 7) {
      setError('비밀번호는 7자리 이상 입력해주세요.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        const { error: signInError } = await auth.signIn(email, password);
        if (signInError) throw signInError;
        navigate('home');
      } else {
        if (!username) { setError('닉네임을 입력해주세요.'); setLoading(false); return; }
        const { error: signUpError } = await auth.signUp(email, password, username);
        if (signUpError) throw signUpError;
        setError('가입 확인 이메일을 발송했습니다. 이메일을 확인해주세요.');
      }
    } catch (err: any) {
      const msg = err?.message || '';
      if (msg.includes('Invalid login credentials')) setError('이메일 또는 비밀번호가 올바르지 않습니다.');
      else if (msg.includes('User already registered')) setError('이미 가입된 이메일입니다.');
      else if (msg.includes('Email not confirmed')) setError('이메일 인증이 필요합니다. 메일함을 확인하세요.');
      else setError(msg || '오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  const handleKakaoLogin = async () => {
    setLoading(true);
    await auth.signInWithKakao();
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    await auth.signInWithGoogle();
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#F8F8F8]">
      {/* Header */}
      <div className="flex items-center justify-center px-4 py-4 relative bg-white border-b border-gray-100">
        <button className="absolute left-4" onClick={() => navigate('home')}>
          <ArrowLeft className="w-6 h-6 text-[#333]" />
        </button>
        <button 
          className="absolute right-4 text-xs font-bold text-[#E64A19] bg-orange-50 px-2 py-1 rounded-md"
          onClick={() => {
            // 게스트 로그인 바이패스 처리 (UI 체험용)
            // 사실상 상태 관리 제어가 AuthContext에 묶여 있으므로, 편의상 메인으로 보냄.
            // protectedRoute가 풀리면서 기능들이 작동하게 됨
            navigate('home');
          }}
        >
          둘러보기
        </button>
        <h1 className="text-lg font-bold text-[#333]">{mode === 'login' ? '로그인' : '회원가입'}</h1>
      </div>

      <div className="flex-1 flex flex-col px-6 pt-12 overflow-y-auto">
        {/* Logo */}
        <div className="text-center mb-12 flex justify-center">
          <Logo className="h-14" />
        </div>
        
        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <p className="text-[13px] text-red-600">{error}</p>
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          {mode === 'signup' && (
            <div>
              <input 
                type="text" 
                placeholder="닉네임"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full p-4 bg-white border border-gray-200 rounded-lg text-[15px] placeholder-gray-400 focus:outline-none focus:border-[#E64A19]" 
              />
            </div>
          )}
          <div>
            <input 
              type="email" 
              placeholder="이메일"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full p-4 bg-white border border-gray-200 rounded-lg text-[15px] placeholder-gray-400 focus:outline-none focus:border-[#E64A19]" 
            />
          </div>
          
          <div>
            <input 
              type="password" 
              placeholder="비밀번호 (7자리 이상)"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              className="w-full p-4 bg-white border border-gray-200 rounded-lg text-[15px] placeholder-gray-400 focus:outline-none focus:border-[#E64A19]" 
            />
          </div>
          
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-[#E64A19] text-white text-[16px] font-medium rounded-lg mt-2 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
            {mode === 'login' ? '로그인' : '회원가입'}
          </button>
        </div>
        
        <div className="flex justify-between text-[14px] text-gray-500 mt-5 px-1">
          <span className="text-gray-400">아이디 · 비밀번호 찾기</span>
          <button 
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
            className="font-bold text-[#333]"
          >
            {mode === 'login' ? '회원가입' : '로그인으로 돌아가기'}
          </button>
        </div>
      </div>
      
      {/* Social Login */}
      <div className="pb-12 px-6">
        <div className="w-full h-[1px] bg-gray-200 mb-6"></div>
        <div className="flex items-center justify-between mb-6">
          <p className="text-[15px] text-[#333]">간편하게 시작하기</p>
          <div className="flex gap-3">
            <button 
              onClick={handleKakaoLogin}
              disabled={loading}
              className="w-12 h-12 rounded-full bg-[#FEE500] flex items-center justify-center disabled:opacity-60"
            >
              <MessageCircle className="w-6 h-6 text-[#333] fill-current" />
            </button>
            <button 
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center disabled:opacity-60"
            >
              <span className="font-bold text-lg text-[#4285F4]">G</span>
            </button>
            <button 
              onClick={() => navigate('home')}
              className="w-12 h-12 rounded-full bg-[#03C75A] flex items-center justify-center"
            >
              <span className="font-bold text-lg text-white">N</span>
            </button>
          </div>
        </div>
        <p className="text-[11px] text-gray-400 text-center tracking-tight">
          계속 진행하면 드립닷컴의 이용약관 및 개인정보 처리방침에 동의하게 됩니다.
        </p>
      </div>
    </div>
  );
}

function HomePage({ navigate }: { navigate: (r: string, p?: any) => void }) {
  const [tab, setTab] = useState<'all' | 'recom'>('all');
  const { isLoggedIn } = useAuth();

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 1. 로고 아래 공간 늘림 (pb-8 ~ pb-10) */}
      <div className="flex items-center justify-between px-4 pt-6 pb-10">
        {/* Logo */}
        <Logo className="h-[28px]" />
        <button className="cursor-pointer hover:bg-gray-50 p-1 rounded-full text-gray-600">
          <Bell className="w-6 h-6" />
        </button>
      </div>
      
      {/* 2. 전체 피드 탭 밑에 공간 늘림 (pb-4) */}
      <div className="flex gap-5 px-4 pt-4 pb-1 border-b border-gray-200">
        <button 
          onClick={() => setTab('all')}
          className={`font-bold pb-3 px-1.5 -mb-1 transition-colors cursor-pointer hover:opacity-80 ${tab === 'all' ? 'text-black border-b-[3px] border-black' : 'text-gray-400'}`}
        >{isLoggedIn ? '내글보기' : '전체 피드'}</button>
        <button 
          onClick={() => setTab('recom')}
          className={`font-bold pb-3 px-1.5 -mb-1 transition-colors cursor-pointer hover:opacity-80 ${tab === 'recom' ? 'text-black border-b-[3px] border-black' : 'text-gray-400'}`}
        >추천</button>
      </div>
      
      <div className="flex-1 overflow-y-auto bg-white pt-5 pb-10 flex flex-col gap-10">
        {MOCK_POSTS.map((post) => (
          <div key={post.id}>
            <PostCard post={post} navigate={navigate} />
          </div>
        ))}
      </div>
    </div>
  );
}

function CommunityPage({ navigate }: { navigate: (r: string, p?: any) => void }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-center px-4 py-3 border-b border-gray-100 relative">
        <button className="absolute left-4" onClick={() => navigate('home')}><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold">커뮤니티</h1>
      </div>
      
      <div className="flex gap-4 px-4 pt-2 border-b border-gray-200 overflow-x-auto whitespace-nowrap scrollbar-hide relative">
        <button className="font-bold text-black border-b-[3px] border-black pb-2 px-1 -mb-[2px]">전체</button>
        <button className="text-gray-400 font-medium pb-2 px-1">일상.자유</button>
        <button className="text-gray-400 font-medium pb-2 px-1">카페후기</button>
        <button className="text-gray-400 font-medium pb-2 px-1">정보공유</button>
        <button className="text-gray-400 font-medium pb-2 px-1">질문하기</button>
      </div>
      
      <div className="flex justify-end px-4 py-3 bg-white">
        <button className="flex items-center gap-1.5 text-sm text-gray-500"><CheckCircle className="w-4 h-4 text-gray-300" strokeWidth={1.5} /> 내글보기</button>
      </div>
      
      <div className="flex-1 overflow-y-auto bg-white">
        {/* Post 1 - Gray (Odd) */}
        <div className="px-5 py-8 border-b border-gray-100 cursor-pointer bg-gray-50" onClick={() => navigate('community-post-detail', { id: 2 })}>
          <p className="text-[14px] text-[#007AFF] font-bold mb-2">정보공유</p>
          <h2 className="text-[18px] font-bold mb-3">온라인 드립 클래스 공유</h2>
          <p className="text-[15px] text-gray-800 line-clamp-2 mb-6 leading-relaxed">안녕하세요. 시간과 장소에 구애받지 않고, 검증된 커리큘럼으로 최고의 바리스타들을 만날 수 있는 클래스를 공유드립니다. 언스페셜티</p>
          <div className="flex items-center justify-between text-[14px] text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full border border-gray-200 flex items-center justify-center text-[8px] font-bold text-black">드립</div> 
              <span className="font-medium text-black">드립닷컴</span> 23분전
            </div>
            <div className="flex items-center gap-4 text-gray-600">
              <span className="flex items-center gap-1.5"><Heart className="w-4 h-4" strokeWidth={1.5} /> 122</span>
              <span className="flex items-center gap-1.5"><MessageCircle className="w-4 h-4" strokeWidth={1.5} /> 270</span>
            </div>
          </div>
        </div>
        
        {/* Post 2 - White (Even) */}
        <div className="px-5 py-8 border-b border-gray-100 flex gap-4 cursor-pointer bg-white" onClick={() => navigate('community-post-detail', { id: 1 })}>
          <div className="flex-1">
            <p className="text-[14px] text-[#FFB300] font-bold mb-2">카페후기</p>
            <h2 className="text-[18px] font-bold mb-3">광화문 '카페 벌새'</h2>
            <p className="text-[15px] text-gray-800 line-clamp-2 mb-6 leading-relaxed">이름처럼 정말 생소하고 예측하기힘든 공간에 조용히 문을 여고 있는 카페였다...</p>
            <div className="flex items-center justify-between text-[14px] text-gray-500">
              <div className="flex items-center gap-2">
                <img src="https://i.pravatar.cc/150?u=sol" className="w-5 h-5 rounded-full object-cover" /> 
                <span className="font-medium text-black">sol_magazine</span> 2026.03.23
              </div>
              <div className="flex items-center gap-4 text-gray-600">
                <span className="flex items-center gap-1.5"><Heart className="w-4 h-4" strokeWidth={1.5} /> 37</span>
                <span className="flex items-center gap-1.5"><MessageCircle className="w-4 h-4" strokeWidth={1.5} /> 12</span>
              </div>
            </div>
          </div>
          <img src="https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=200" className="w-24 h-24 object-cover rounded-lg shrink-0" />
        </div>

        {/* Post 3 - Gray (Odd) */}
        <div className="px-5 py-8 border-b border-gray-100 cursor-pointer bg-gray-50" onClick={() => navigate('community-post-detail', { id: 3 })}>
          <p className="text-[14px] text-[#FF3B30] font-bold mb-2">일상.자유</p>
          <h2 className="text-[18px] font-bold mb-3">비오는 아침 최애 커피와 음악 한잔</h2>
          <p className="text-[15px] text-gray-800 line-clamp-2 mb-6 leading-relaxed">아침부터 봄을 알리는 봄비가 내려 비가오면 생각나는 음악과 가장 좋아하는 커피를 내려 시간을 보낸다.</p>
          <div className="flex items-center justify-between text-[14px] text-gray-500">
            <div className="flex items-center gap-2">
              <img src="https://i.pravatar.cc/150?u=oesther" className="w-5 h-5 rounded-full object-cover" /> 
              <span className="font-medium text-black">oesther__</span> 2026.03.16
            </div>
            <div className="flex items-center gap-4 text-gray-600">
              <span className="flex items-center gap-1.5"><Heart className="w-4 h-4" strokeWidth={1.5} /> 122</span>
              <span className="flex items-center gap-1.5"><MessageCircle className="w-4 h-4" strokeWidth={1.5} /> 270</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WriteModal({ navigate }: { navigate: (r: string) => void }) {
  return (
    <div className="absolute inset-0 bg-black/50 flex flex-col justify-end z-50">
      <div className="bg-white rounded-t-2xl p-6 pb-safe">
        <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-6"></div>
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold">어떤 글을 작성할까요?</h2>
          <button onClick={() => navigate('home')}><X className="w-6 h-6 text-gray-400" /></button>
        </div>
        <p className="text-sm text-gray-500 mb-6">원하는 글쓰기 방식을 선택해주세요</p>
        
        <div className="space-y-3 mb-6">
          <button onClick={() => navigate('write-drip')} className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-transparent hover:border-[#E65C3D] text-left">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
              <Coffee className="w-6 h-6 text-gray-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg">드립노트 쓰기</span>
                <span className="bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded font-bold">NEW</span>
              </div>
              <p className="text-sm text-gray-500">나만의 커피 레시피와 맛을 기록해요</p>
            </div>
          </button>
          
          <button onClick={() => navigate('write-community')} className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-transparent hover:border-[#E65C3D] text-left">
            <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center shadow-sm">
              <MessageCircle className="w-6 h-6 text-[#E65C3D]" />
            </div>
            <div>
              <span className="font-bold text-lg">커뮤니티 글 쓰기</span>
              <p className="text-sm text-gray-500">커피에 대한 이야기를 나눠요</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

function WriteDripNote({ navigate }: { navigate: (r: string) => void }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={() => navigate('home')}><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold">드립피드 쓰기</h1>
        <button className="text-[#E65C3D] font-bold">등록</button>
      </div>
      
      <div className="flex-1 overflow-y-auto pb-10">
        <div className="p-4 flex gap-3 overflow-x-auto scrollbar-hide">
          <button className="w-20 h-20 shrink-0 border border-gray-200 rounded-xl flex flex-col items-center justify-center gap-1 bg-gray-50 text-gray-400">
            <ImageIcon className="w-6 h-6" />
            <span className="text-xs">0/5</span>
          </button>
          <img src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80&w=200" className="w-20 h-20 shrink-0 object-cover rounded-xl" />
          <img src="https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=200" className="w-20 h-20 shrink-0 object-cover rounded-xl" />
        </div>
        
        <div className="px-4 py-2">
          <textarea 
            placeholder="오늘의 드립 커피 경험을 공유해주세요.&#13;&#10;향은 어떠셨나요?&#13;&#10;과일 맛이나 고소한 맛이 나셨나요?" 
            className="w-full h-32 resize-none outline-none text-gray-700 placeholder-gray-400"
          ></textarea>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>• 최대 5장 (파일당 10MB 이내)<br/>• JPG, PNG, WEBP 지원</span>
            <span>0/500</span>
          </div>
        </div>
        
        <div className="border-t-8 border-gray-50">
          <button onClick={() => navigate('search-cafe')} className="w-full flex items-center justify-between p-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center"><MapPin className="w-5 h-5 text-[#E65C3D]" /></div>
              <div className="text-left">
                <p className="font-bold">카페 태그하기</p>
                <p className="text-xs text-gray-500">어디에서 드셨나요?</p>
              </div>
            </div>
            <ChevronLeft className="w-5 h-5 text-gray-400 rotate-180" />
          </button>
          
          <button onClick={() => navigate('search-origin')} className="w-full flex items-center justify-between p-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center"><Globe className="w-5 h-5 text-[#E65C3D]" /></div>
              <div className="text-left">
                <p className="font-bold">원두 원산지</p>
                <p className="text-xs text-gray-500">(선택사항)</p>
              </div>
            </div>
            <ChevronLeft className="w-5 h-5 text-gray-400 rotate-180" />
          </button>
        </div>
        
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold flex items-center gap-2 mb-3"><Coffee className="w-5 h-5 text-[#E65C3D]" /> 추출 도구</h3>
          <div className="flex flex-wrap gap-2">
            <button className="px-4 py-2 rounded-full border border-[#E65C3D] text-[#E65C3D] bg-orange-50 text-sm">V60</button>
            <button className="px-4 py-2 rounded-full border border-gray-200 text-gray-600 text-sm">칼리타</button>
            <button className="px-4 py-2 rounded-full border border-gray-200 text-gray-600 text-sm">케멕스</button>
            <button className="px-4 py-2 rounded-full border border-gray-200 text-gray-600 text-sm">에어로프레스</button>
            <button className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-400"><PlusSquare className="w-4 h-4" /></button>
          </div>
        </div>
        
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold flex items-center gap-2 mb-3"><span className="text-[#E65C3D]">#</span> 해시태그</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1.5 bg-orange-50 text-[#E65C3D] rounded-md text-sm flex items-center gap-1">#에티오피아 <X className="w-3 h-3" /></span>
            <span className="px-3 py-1.5 bg-orange-50 text-[#E65C3D] rounded-md text-sm flex items-center gap-1">#과일향 <X className="w-3 h-3" /></span>
          </div>
          <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2">
            <span className="text-gray-400 mr-2">#</span>
            <input type="text" placeholder="태그 추가 (예: #꽃향 #약배전)" className="bg-transparent flex-1 outline-none text-sm" />
            <button className="text-[#E65C3D] text-sm font-bold">추가</button>
          </div>
        </div>
        
        <div className="p-4">
          <textarea 
            placeholder="상세 정보 (원두, 비율, 온도)" 
            className="w-full h-24 resize-none outline-none text-sm text-gray-700 placeholder-gray-400"
          ></textarea>
          <div className="text-right text-xs text-gray-400">0/50</div>
        </div>
      </div>
    </div>
  );
}

function WriteCommunity({ navigate }: { navigate: (r: string) => void }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={() => navigate('home')}><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold">글 남기기</h1>
        <button className="text-[#E65C3D] font-bold">등록</button>
      </div>
      
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <p className="font-bold mb-3 text-sm">주제 선택하기</p>
          <div className="flex gap-2">
            <button className="px-4 py-1.5 bg-[#E65C3D] text-white rounded-full text-sm">일상.자유</button>
            <button className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-sm">카페후기</button>
            <button className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-sm">정보공유</button>
            <button className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-sm">질문하기</button>
          </div>
        </div>
        
        <div className="p-4 border-b border-gray-100 relative">
          <textarea 
            rows={2}
            className="w-full text-lg font-bold outline-none resize-none bg-transparent relative z-10" 
            placeholder=""
            onChange={(e) => {
              const el = e.target;
              if (el.value) {
                el.nextElementSibling?.classList.add('hidden');
              } else {
                el.nextElementSibling?.classList.remove('hidden');
              }
            }}
          ></textarea>
          <div className="absolute top-4 left-4 pointer-events-none z-0">
            <p className="text-lg font-bold text-gray-400">글 작성</p>
            <p className="text-[13.5px] text-gray-300 mt-1">제목을 입력해 주세요.</p>
          </div>
        </div>
        
        <div className="flex-1 p-4">
          <textarea 
            placeholder="커피관련된 일상, 정보공유, 궁금한점 등 자유롭게 나눠주세요." 
            className="w-full h-full resize-none outline-none text-gray-700 placeholder-gray-400"
          ></textarea>
        </div>
        
        <div className="p-4 border-t border-gray-100 flex items-center justify-between">
          <button className="flex items-center gap-2 text-gray-600"><ImageIcon className="w-5 h-5" /> 사진 추가하기</button>
          <ChevronLeft className="w-5 h-5 text-gray-400 rotate-180" />
        </div>
      </div>
    </div>
  );
}

function CafeSearch({ navigate }: { navigate: (r: string) => void }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center px-4 py-3 border-b border-gray-100">
        <button onClick={() => navigate('write-drip')} className="mr-4"><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold flex-1 text-center pr-10">카페 검색</h1>
      </div>
      
      <div className="p-4">
        <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2.5 mb-6">
          <Search className="w-5 h-5 text-gray-400 mr-2" />
          <input type="text" placeholder="카페 이름을 검색하세요." className="bg-transparent flex-1 outline-none text-sm" />
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => navigate('write-drip')}>
            <div className="flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=100&h=100&fit=crop" className="w-12 h-12 rounded-lg object-cover" />
              <div>
                <p className="font-bold">블루보틀 성수</p>
                <p className="text-xs text-gray-500">서울시 성동구 아차산로 7</p>
              </div>
            </div>
            <div className="w-6 h-6 rounded-full border-4 border-[#E65C3D] flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-[#E65C3D] rounded-full"></div>
            </div>
          </div>
          
          <div className="flex items-center justify-between cursor-pointer" onClick={() => navigate('write-drip')}>
            <div className="flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=100&h=100&fit=crop" className="w-12 h-12 rounded-lg object-cover" />
              <div>
                <p className="font-bold">앤트러사이트 한남</p>
                <p className="text-xs text-gray-500">서울시 용산구 이태원로 240</p>
              </div>
            </div>
            <div className="w-6 h-6 rounded-full border border-gray-300"></div>
          </div>
          
          <div className="flex items-center justify-between cursor-pointer" onClick={() => navigate('write-drip')}>
            <div className="flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=100&h=100&fit=crop" className="w-12 h-12 rounded-lg object-cover" />
              <div>
                <p className="font-bold">테라로사 포스코센터점</p>
                <p className="text-xs text-gray-500">서울시 강남구 테헤란로 440</p>
              </div>
            </div>
            <div className="w-6 h-6 rounded-full border border-gray-300"></div>
          </div>
          
          <div className="flex items-center justify-between cursor-pointer" onClick={() => navigate('write-drip')}>
            <div className="flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1511920170033-f8396924c348?w=100&h=100&fit=crop" className="w-12 h-12 rounded-lg object-cover" />
              <div>
                <p className="font-bold">어니언 안국</p>
                <p className="text-xs text-gray-500">서울시 종로구 계동길 5</p>
              </div>
            </div>
            <div className="w-6 h-6 rounded-full border border-gray-300"></div>
          </div>
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500 mb-4">찾으시는 카페가 목록에 없으신가요?</p>
          <button className="px-6 py-3 bg-orange-50 text-[#E65C3D] font-bold rounded-lg flex items-center justify-center gap-2 mx-auto">
            <MapPin className="w-5 h-5" /> 새로운 카페 추가 요청하기
          </button>
        </div>
      </div>
    </div>
  );
}

function OriginSelect({ navigate }: { navigate: (r: string) => void }) {
  return (
    <div className="flex flex-col h-full bg-[#FAFAFA]">
      <div className="flex items-center px-4 py-3 bg-white border-b border-gray-100">
        <button onClick={() => navigate('write-drip')} className="mr-4"><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold flex-1 text-center pr-10">원산지 선택</h1>
      </div>
      
      <div className="p-4 bg-white border-b border-gray-100">
        <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2.5">
          <Search className="w-5 h-5 text-gray-400 mr-2" />
          <input type="text" placeholder="국가 또는 지역 검색" className="bg-transparent flex-1 outline-none text-sm" />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="mb-6">
          <h2 className="text-xs font-bold text-[#D49A6A] mb-3">아프리카 (AFRICA)</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">🇪🇹</div>
                <span className="font-medium">에티오피아</span>
              </div>
              <CheckCircle className="w-6 h-6 text-[#E65C3D] fill-current" />
            </div>
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">🇰🇪</div>
                <span className="font-medium">케냐</span>
              </div>
              <Circle className="w-6 h-6 text-gray-200" />
            </div>
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">🇷🇼</div>
                <span className="font-medium">르완다</span>
              </div>
              <Circle className="w-6 h-6 text-gray-200" />
            </div>
          </div>
        </div>
        
        <div className="mb-6">
          <h2 className="text-xs font-bold text-[#D49A6A] mb-3">중남미 (CENTRAL/SOUTH AMERICA)</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">🇨🇴</div>
                <span className="font-medium">콜롬비아</span>
              </div>
              <Circle className="w-6 h-6 text-gray-200" />
            </div>
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">🇧🇷</div>
                <span className="font-medium">브라질</span>
              </div>
              <CheckCircle className="w-6 h-6 text-[#E65C3D] fill-current" />
            </div>
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">🇬🇹</div>
                <span className="font-medium">과테말라</span>
              </div>
              <Circle className="w-6 h-6 text-gray-200" />
            </div>
          </div>
        </div>
        
        <div className="mb-6">
          <h2 className="text-xs font-bold text-[#D49A6A] mb-3">아시아 (ASIA)</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">🇮🇩</div>
                <span className="font-medium">인도네시아</span>
              </div>
              <Circle className="w-6 h-6 text-gray-200" />
            </div>
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">🇻🇳</div>
                <span className="font-medium">베트남</span>
              </div>
              <Circle className="w-6 h-6 text-gray-200" />
            </div>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 pb-safe">
        <button onClick={() => navigate('write-drip')} className="w-full py-4 bg-[#E65C3D] text-white font-bold rounded-xl">2개의 원산지 선택 완료</button>
      </div>
    </div>
  );
}

function PostDetail({ navigate, params }: { navigate: (r: string, p?: any) => void, params: any }) {
  const post = MOCK_POSTS.find(p => p.id === params.id) || MOCK_POSTS[0];

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white z-10">
        <button onClick={() => navigate('home')}><ChevronLeft className="w-6 h-6" /></button>
        <button><Bell className="w-6 h-6 text-gray-600" /></button>
      </div>
      
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <img src={post.author.avatar} className="w-9 h-9 rounded-full object-cover" />
            <div>
              <p className="text-[15px] font-bold text-gray-900 leading-tight">{post.author.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{post.author.time}</p>
            </div>
          </div>
          <MoreHorizontal className="w-5 h-5 text-gray-400" />
        </div>
        
        {post.images && post.images.length > 0 && (
          <div className="relative w-full">
            <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide">
              {post.images.map((img: string, idx: number) => (
                <img 
                  key={idx} 
                  src={img} 
                  className="w-full aspect-[4/3] object-cover shrink-0 snap-center" 
                />
              ))}
            </div>
            {post.images.length > 1 && (
              <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full font-medium tracking-wide">
                1/{post.images.length}
              </div>
            )}
          </div>
        )}
        
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-1.5 text-[15px] font-medium text-gray-800">
                <Heart className="w-[26px] h-[26px] text-red-500 fill-current" strokeWidth={1.5} /> 
                <span>{post.likes}</span>
              </button>
              <button className="flex items-center gap-1.5 text-[15px] font-medium text-gray-800">
                <MessageCircle className="w-[26px] h-[26px]" strokeWidth={1.5} /> 
                <span>{post.comments}</span>
              </button>
              <button>
                <Share2 className="w-[26px] h-[26px]" strokeWidth={1.5} />
              </button>
            </div>
            <button>
              <Bookmark className="w-[26px] h-[26px]" strokeWidth={1.5} />
            </button>
          </div>
          
          <p className="text-[15px] text-gray-800 leading-relaxed tracking-tight mb-2">{post.content}</p>
          {post.tags && <p className="text-[14px] text-[#E65C3D] tracking-tight mb-6">{post.tags.join(' ')}</p>}
          
          {post.location && (
            <div onClick={() => navigate('cafe-location', { id: post.location.id })} className="bg-orange-50 rounded-xl p-4 flex items-center gap-3 mb-4 cursor-pointer">
              <MapPin className="w-5 h-5 text-[#E65C3D]" />
              <div>
                <p className="font-bold text-[#E65C3D]">{post.location.name}</p>
                <p className="text-xs text-[#E65C3D]/70">{post.location.address}</p>
              </div>
            </div>
          )}
          
          {post.dripInfo && (
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">드립 정보</h3>
                <Coffee className="w-5 h-5 text-gray-600" />
              </div>
              
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">추출 방식</p>
                <div className="flex flex-wrap gap-2">
                  {post.dripInfo.method.map((m, i) => (
                    <span key={i} className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-sm font-medium flex items-center gap-1">
                      {i === 0 ? <span className="text-[#E65C3D]">💧</span> : <span className="text-gray-600">☕</span>} {m}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <p className="text-xs text-gray-500 mb-2">사용 원두</p>
                <div className="space-y-2">
                  {post.dripInfo.beans.map((b, i) => (
                    <div key={i} className="bg-white p-3 rounded-lg border border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full ${i === 0 ? 'bg-amber-800' : 'bg-gray-800'}`}></div>
                        <div>
                          <p className="font-bold text-sm">{b.name}</p>
                          <p className="text-[10px] text-gray-500">{b.desc}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-bold ${i === 0 ? 'text-[#E65C3D]' : 'text-gray-500'}`}>{b.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="border-t border-gray-100 p-4">
          <div className="flex gap-3 mb-4">
            <img src="https://i.pravatar.cc/150?u=uk" className="w-8 h-8 rounded-full" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-sm">ukwaehan_0sajang</span>
                <span className="text-xs text-gray-400">2026.03.23 10:34</span>
              </div>
              <p className="text-sm text-gray-800 mb-2">안녕하세요. 저도 커린이인데요 언스페셜티에서 강의듣고 이제 제법 흉내낼 정도가 되었습니다.</p>
              <button className="text-xs text-gray-400 font-medium flex items-center gap-1"><MessageCircle className="w-3 h-3" /> 답글</button>
            </div>
            <MoreHorizontal className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-3 pb-safe flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">🙂</div>
        <div className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 flex items-center justify-between">
          <input type="text" placeholder="댓글 남기기" className="bg-transparent outline-none text-sm w-full" />
          <button className="text-gray-400 font-bold text-sm whitespace-nowrap ml-2">등록</button>
        </div>
      </div>
    </div>
  );
}

function CommunityPostDetail({ navigate, params }: { navigate: (r: string, p?: any) => void, params: any }) {
  const post = MOCK_POSTS.find(p => p.id === params.id) || MOCK_POSTS[0];
  
  // Determine category color based on id for demo purposes
  const categoryColor = params.id === 2 ? '#007AFF' : params.id === 1 ? '#FFB300' : '#FF3B30';
  const categoryName = params.id === 2 ? '정보공유' : params.id === 1 ? '카페후기' : '일상.자유';

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white z-10">
        <button onClick={() => navigate('community')}><ChevronLeft className="w-6 h-6" strokeWidth={1.5} /></button>
        <button><Bell className="w-6 h-6 text-gray-600" /></button>
      </div>
      
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-5 py-8">
          <p className="text-[14px] font-bold mb-2" style={{ color: categoryColor }}>{categoryName}</p>
          <h2 className="text-[22px] font-bold mb-4 leading-tight">{post.content.split('\n')[0]}</h2>
          
          <div className="flex items-center justify-between text-[14px] text-gray-500 mb-8">
            <div className="flex items-center gap-2">
              <img src={post.author.avatar} className="w-6 h-6 rounded-full object-cover" /> 
              <span className="font-medium text-black">{post.author.name}</span> 
              <span>{post.author.time}</span>
            </div>
          </div>
          
          <div className="text-[16px] text-gray-800 leading-relaxed mb-8">
            {post.content}
          </div>
          
          {post.images && post.images.length > 0 && (
            <div className="flex flex-col gap-4 mb-8">
              {post.images.map((img: string, idx: number) => (
                <img key={idx} src={img} className="w-full rounded-xl object-cover" />
              ))}
            </div>
          )}
          
          <div className="flex items-center gap-4 text-gray-600 border-t border-gray-100 pt-6">
            <button className="flex items-center gap-1.5"><Heart className="w-5 h-5" strokeWidth={1.5} /> 공감 {post.likes}</button>
            <button className="flex items-center gap-1.5"><MessageCircle className="w-5 h-5" strokeWidth={1.5} /> 댓글 12</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CafeLocation({ navigate, params }: { navigate: (r: string, p?: any) => void, params: any }) {
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Top Image Area */}
      <div className="relative h-[240px] shrink-0">
        <img src="https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover" />
        <button onClick={() => navigate('post-detail', { id: params.id || 1 })} className="absolute top-4 left-4 text-white">
          <X className="w-7 h-7" />
        </button>
      </div>
      
      {/* Black Info Box */}
      <div className="w-full shrink-0">
        <div className="bg-black text-white px-5 py-3">
          <h1 className="text-[22px] font-bold">어니언 안국</h1>
        </div>
        <div className="bg-black text-white px-5 py-3 border-t border-gray-800">
          <p className="text-[15px]">서울시 종로구 계동길 5</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-5 py-8">
        {/* Location Title & Line */}
        <div className="mb-6">
          <h2 className="text-[26px] font-bold mb-2">Location</h2>
          <div className="w-full h-[2px] bg-black"></div>
        </div>
        
        {/* Map Area */}
        <div className="relative h-[200px] bg-gray-100 mb-6 border border-gray-200">
          {/* Mock Map Image */}
          <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800&blur=2" className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 font-medium">지도 영역</div>
          
          {/* Map Buttons */}
          <div className="absolute bottom-3 left-3 right-3 flex gap-2">
            <button className="flex-1 bg-white py-2.5 text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm border border-gray-100">
              <span className="text-[#03C75A] font-black">N</span> 네이버 지도
            </button>
            <button className="flex-1 bg-white py-2.5 text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm border border-gray-100">
              <span className="text-[#FEE500] font-black">K</span> 카카오 지도
            </button>
          </div>
        </div>
        
        {/* Contact Info */}
        <div className="space-y-5 mb-10">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-gray-600 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="text-[15px] text-gray-800">서울 종로구 계동길 5 <button className="text-[13px] text-gray-500 underline ml-2">복사</button></p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-gray-600 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="text-[15px] text-gray-800">070-8282-2424 <button className="text-[13px] text-gray-500 underline ml-2">복사</button></p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-gray-600 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="text-[15px] text-gray-800 underline">공식 웹사이트</p>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="border-t border-b border-gray-300">
          <button 
            onClick={() => navigate('admin')}
            className="flex items-center gap-3 text-[15px] font-bold text-red-600 w-full text-left py-4 border-b border-gray-200"
          >
            <Shield className="w-5 h-5 text-red-600" strokeWidth={2} /> 관리자 패널 이동
          </button>
          <button className="flex items-center gap-3 text-[15px] text-gray-800 w-full text-left py-4 border-b border-gray-200">
            <FileText className="w-5 h-5 text-gray-500" strokeWidth={1.5} /> 정보수정 제안
          </button>
          <button className="flex items-center gap-3 text-[15px] text-gray-800 w-full text-left py-4">
            <Edit3 className="w-5 h-5 text-gray-500" strokeWidth={1.5} /> 업체 등록 문의
          </button>
        </div>
      </div>
    </div>
  );
}

function MyPage({ navigate, user }: { navigate: (r: string) => void; user: any }) {
  const handleLogout = async () => {
    await auth.signOut();
    navigate('login');
  };

  const displayName = user?.user_metadata?.username || user?.email?.split('@')[0] || 'user';

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-center px-4 py-3 border-b border-gray-100 relative">
        <button className="absolute left-4" onClick={() => navigate('home')}><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold">마이페이지</h1>
        <button className="absolute right-4"><Settings className="w-6 h-6 text-gray-600" /></button>
      </div>
      
      <div className="p-6 flex items-start gap-6">
        <div className="relative shrink-0">
          <img src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80&w=200" className="w-24 h-24 rounded-full object-cover border border-gray-100" />
          <button className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full border border-gray-200 flex items-center justify-center shadow-sm">
            <ImageIcon className="w-3.5 h-3.5 text-gray-400" />
          </button>
        </div>
        <div className="flex-1 pt-1">
          <h2 className="text-[22px] font-bold mb-3">{displayName}</h2>
          <div className="flex items-center gap-4 mb-4">
            <div>
              <p className="text-[11px] text-gray-400 mb-0.5">드립노트</p>
              <p className="text-[15px] font-bold">102</p>
            </div>
            <div className="w-px h-6 bg-gray-200"></div>
            <div>
              <p className="text-[11px] text-gray-400 mb-0.5">스크랩</p>
              <p className="text-[15px] font-bold">20</p>
            </div>
            <div className="w-px h-6 bg-gray-200"></div>
            <div>
              <p className="text-[11px] text-gray-400 mb-0.5">좋아요</p>
              <p className="text-[15px] font-bold">21</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => { navigate('home'); }}
              className="flex-1 py-1.5 border border-black rounded-full text-[12px] font-medium">프로필 편집</button>
            <button 
              onClick={handleLogout}
              className="flex-1 py-1.5 border border-red-400 text-red-500 rounded-full text-[12px] font-medium">로그아웃</button>
          </div>
        </div>
      </div>
      
      <div className="flex border-b border-gray-200">
        <button className="flex-1 py-3 font-bold text-black border-b-[3px] border-black -mb-[2px]">내가 쓴 글</button>
        <button className="flex-1 py-3 text-gray-400 font-medium">저장됨</button>
        <button className="flex-1 py-3 text-gray-400 font-medium">좋아요</button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="w-full aspect-square bg-[#6B4EFF]"></div>
          <div className="w-full aspect-square bg-[#6B4EFF]"></div>
          <div className="w-full aspect-square bg-[#6B4EFF]"></div>
          <div className="w-full aspect-square bg-[#6B4EFF]"></div>
        </div>
      </div>
    </div>
  );
}

// --- MAIN APP ---

export default function App() {
  const { isLoggedIn, loading: authLoading, user } = useAuth();
  const [route, setRoute] = useState('home');
  const [params, setParams] = useState<any>({});

  // 사용자의 요청에 따라 강제로 로그인으로 리다이렉트하는 부분을 제거함.
  // 첫 화면은 항상 home이 되도록 수정.

  const navigate = (newRoute: string, newParams: any = {}) => {
    // 모든 페이지에 자유롭게 접근할 수 있도록 로그인 리다이렉트를 제거함. (사용자의 UI 경험 개선 요구사항)
    setRoute(newRoute);
    setParams(newParams);
  };

  // 인증 로딩 중 스피너
  if (authLoading) {
    return (
      <div className="w-full h-screen bg-gray-100 flex justify-center">
        <div className="w-full max-w-md h-full bg-white flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-[#E64A19] animate-spin" />
            <p className="text-gray-500 text-sm">불러오는 중...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-gray-100 flex justify-center">
      <div className="w-full max-w-md h-full bg-white relative overflow-hidden shadow-2xl flex flex-col">
        <div className="flex-1 overflow-hidden relative">
          {route === 'login' && <LoginPage navigate={navigate} />}
          {route === 'home' && <HomePage navigate={navigate} />}
          {route === 'community' && <CommunityPage navigate={navigate} />}
          {route === 'write-modal' && (
            <>
              <HomePage navigate={navigate} />
              <WriteModal navigate={navigate} />
            </>
          )}
          {route === 'write-drip' && <WriteDripNote navigate={navigate} />}
          {route === 'write-community' && <WriteCommunity navigate={navigate} />}
          {route === 'search-cafe' && <CafeSearch navigate={navigate} />}
          {route === 'search-origin' && <OriginSelect navigate={navigate} />}
          {route === 'post-detail' && <PostDetail navigate={navigate} params={params} />}
          {route === 'community-post-detail' && <CommunityPostDetail navigate={navigate} params={params} />}
          {route === 'cafe-location' && <CafeLocation navigate={navigate} params={params} />}
          {route === 'my' && <MyPage navigate={navigate} user={user} />}
          {route === 'admin' && <AdminDashboard navigate={navigate} />}
        </div>

        {/* Bottom Nav - 로그인 후 메인 탭에서만 표시 */}
        {['home', 'community', 'my'].includes(route) && <BottomNav route={route} navigate={navigate} />}
      </div>
    </div>
  );
}


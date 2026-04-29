/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home, FileText, PlusSquare, User, 
  Coffee, ChevronLeft, Search, MapPin, Phone, 
  Globe, Edit3, Image as ImageIcon, CheckCircle, 
  Circle, Heart, MessageCircle, Share2, Bookmark, 
  MoreHorizontal, X, Bell, Settings, ArrowLeft, LogIn,
  Loader2, AlertCircle, Shield, Sparkles
} from 'lucide-react';
import { supabase } from './lib/supabase';
import { useAuth } from './context/AuthContext';
import AdminDashboard from './pages/AdminDashboard';

// --- MOCK DATA ---
const MOCK_POSTS = [
  {
    id: 'm1',
    content: "오늘 성수동 블루보틀에서 직접 내린 에티오피아 예가체프! 꽃향기가 정말 가득하네요. 집에서도 이런 맛을 낼 수 있다니 감동입니다.",
    images: ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800"],
    likes: 124,
    comments: 12,
    tags: ["홈카페", "에티오피아", "핸드드립"],
    isRecommended: true,
    author: { name: "커피요정", avatar: "https://i.pravatar.cc/150?u=1", time: "3시간 전" }
  },
  {
    id: 'm2',
    content: "테라로사 원두로 내려본 과테말라 안티구아. 묵직한 바디감이 일품입니다. 아침을 깨우는 최고의 한 잔이네요.",
    images: ["https://images.unsplash.com/photo-1544787210-2131920ad518?w=800"],
    likes: 85,
    comments: 5,
    tags: ["과테말라", "테라로사", "모닝커피"],
    isRecommended: false,
    author: { name: "드립마스터", avatar: "https://i.pravatar.cc/150?u=2", time: "5시간 전" }
  },
  {
    id: 'm3',
    content: "어니언 안국점에 다녀왔습니다. 한옥 분위기에서 즐기는 드립커피는 정말 특별하네요. 산미가 적절해서 좋았습니다.",
    images: ["https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=800"],
    likes: 210,
    comments: 18,
    tags: ["어니언", "안국", "한옥카페"],
    isRecommended: true,
    author: { name: "카페탐험가", avatar: "https://i.pravatar.cc/150?u=3", time: "12시간 전" }
  },
  {
    id: 'm4',
    content: "드디어 구매한 케멕스로 첫 드립! 추출 과정이 너무 아름다워요. 맛도 깔끔하고 깨끗한 느낌입니다.",
    images: ["https://images.unsplash.com/photo-1541167760496-162955ed8a9f?w=800"],
    likes: 156,
    comments: 9,
    tags: ["케멕스", "클린컵", "브루잉"],
    isRecommended: false,
    author: { name: "도구장인", avatar: "https://i.pravatar.cc/150?u=4", time: "1일 전" }
  },
  {
    id: 'm5',
    content: "콜롬비아 엘 파라이소 리치! 진짜 우유에 탄 리치 맛이 나요. 무산소 발효의 힘이란 대단합니다.",
    images: ["https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800"],
    likes: 312,
    comments: 42,
    tags: ["무산소발효", "콜롬비아", "리치피치"],
    isRecommended: true,
    author: { name: "향미중독", avatar: "https://i.pravatar.cc/150?u=5", time: "2일 전" }
  }
];

const MOCK_COMMUNITY_POSTS = [
  {
    id: 'c1',
    category: "정보공유",
    title: "초보를 위한 하리오 V60 레시피 공유",
    content: "하리오 V60으로 초보자도 쉽게 맛있는 커피를 내릴 수 있는 황금 비율을 공유합니다. 원두 20g에 물 300ml, 온도는 92도가 적당해요...",
    created_at: new Date(Date.now() - 3600000).toISOString(),
    likes: 45
  },
  {
    id: 'c2',
    category: "카페후기",
    title: "성수동 새로 생긴 로스터리 솔직 후기",
    content: "어제 오픈한 성수동 '카페 벌새' 다녀왔습니다. 에티오피아 내추럴 라인이 정말 화려하네요. 인테리어도 깔끔하고 추천합니다.",
    created_at: new Date(Date.now() - 7200000).toISOString(),
    likes: 28
  },
  {
    id: 'c3',
    category: "일상.자유",
    title: "비오는 아침 최고는 역시 핸드드립이죠",
    content: "창밖 비구경하면서 내리는 커피향이 집안 가득 퍼질 때 가장 행복합니다. 여러분은 오늘 어떤 커피로 시작하셨나요?",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    likes: 122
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

function AlertModal({ message, onClose }: { message: string, onClose: () => void }) {
  return (
    <div className="absolute inset-0 bg-black/60 z-[1000] flex items-center justify-center p-8 backdrop-blur-[2px]">
      <div className="bg-white w-full max-w-[300px] rounded-[24px] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-[#E65C3D]" />
          </div>
          <p className="text-[15px] font-bold text-gray-900 leading-relaxed mb-6 whitespace-pre-wrap">{message}</p>
          <button 
            onClick={onClose}
            className="w-full py-3.5 bg-[#E65C3D] text-white rounded-xl font-bold shadow-lg shadow-orange-100 active:scale-95 transition-all"
          >
            확인
          </button>
        </div>
      </div>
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
  const [liked, setLiked] = useState(false);
  const [scrapped, setScrapped] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes || 0);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLiked(!liked);
    setLikesCount(prev => liked ? prev - 1 : prev + 1);
  };

  const handleScrap = (e: React.MouseEvent) => {
    e.stopPropagation();
    setScrapped(!scrapped);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({ title: '드립닷컴 피드', text: post.content, url: window.location.href });
    } else {
      alert('링크가 복사되었습니다.');
    }
  };

  return (
    <div className="bg-white pb-3 p-4">
      <div className="flex items-start gap-3">
        <button className="shrink-0" onClick={() => navigate('my')}>
          <img 
            src={post.author.avatar} 
            alt="" 
            className="w-10 h-10 rounded-full object-cover" 
          />
        </button>
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <button className="text-left" onClick={() => navigate('my')}>
              <p className="text-[15px] font-bold text-gray-900 leading-tight">{post.author.name}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{post.author.time}</p>
            </button>
            <button className="cursor-pointer hover:bg-gray-100 p-1 rounded-full text-gray-400">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          
          {/* Image Carousel */}
          <div className="relative w-full mb-3 cursor-pointer" onClick={() => navigate('post-detail', { id: post.id })}>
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
              <button 
                onClick={handleLike}
                className="flex items-center gap-1.5 text-[14px] font-medium text-gray-600 cursor-pointer hover:text-black py-1 px-1.5 -ml-1.5 rounded"
              >
                <Heart className={`w-[20px] h-[20px] ${liked ? 'text-red-500 fill-current' : 'text-gray-400'}`} strokeWidth={1.5} /> 
                <span>{likesCount}</span>
              </button>
              <button 
                className="flex items-center gap-1.5 text-[14px] font-medium text-gray-600 cursor-pointer hover:text-black py-1 px-1.5 rounded"
                onClick={() => navigate('post-detail', { id: post.id })}
              >
                <MessageCircle className="w-[20px] h-[20px] text-gray-400" strokeWidth={1.5} /> 
                <span>{post.comments}</span>
              </button>
              <button onClick={handleShare} className="cursor-pointer p-1.5 text-gray-400 hover:text-black rounded">
                <Share2 className="w-[20px] h-[20px]" strokeWidth={1.5} />
              </button>
            </div>
            <button onClick={handleScrap} className="cursor-pointer p-1.5 hover:text-black rounded">
              <Bookmark className={`w-[20px] h-[20px] ${scrapped ? 'text-blue-500 fill-current' : 'text-gray-400'}`} strokeWidth={1.5} />
            </button>
          </div>

          {/* Content */}
          <div className="cursor-pointer" onClick={() => navigate('post-detail', { id: post.id })}>
            <p className="text-[14px] text-gray-800 line-clamp-2 leading-relaxed tracking-tight">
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
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        navigate('home');
      } else {
        if (!username) { setError('닉네임을 입력해주세요.'); setLoading(false); return; }
        const { error: signUpError } = await supabase.auth.signUp({ email, password, options: { data: { username } } });
        if (signUpError) throw signUpError;
        setError('');
        alert('가입 확인 이메일을 발송했습니다. 메일함을 확인하여 인증을 완료해주세요!');
        setMode('login');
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
      await supabase.auth.signInWithOAuth({ provider: 'kakao' });
      setLoading(false);
    };

    const handleGoogleLogin = async () => {
      setLoading(true);
      await supabase.auth.signInWithOAuth({ provider: 'google' });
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
              <p className="text-xs text-gray-500 mb-1 ml-1 font-bold">닉네임</p>
              <input 
                type="text" 
                placeholder="어떤 이름으로 불러드릴까요?"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full p-4 bg-white border border-gray-200 rounded-lg text-[15px] placeholder-gray-400 focus:outline-none focus:border-[#E64A19]" 
              />
            </div>
          )}
          
          <div>
            <p className="text-xs text-gray-500 mb-1 ml-1 font-bold">이메일</p>
            <input 
              type="email" 
              placeholder="example@dreep.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full p-4 bg-white border border-gray-200 rounded-lg text-[15px] placeholder-gray-400 focus:outline-none focus:border-[#E64A19]" 
            />
            {mode === 'signup' && (
              <p className="mt-2 ml-1 text-[11px] text-[#E64A19] font-medium tracking-tight">가이드: 유효한 이메일 형식을 입력해 주세요.</p>
            )}
          </div>
          
          <div>
            <p className="text-xs text-gray-500 mb-1 ml-1 font-bold">비밀번호</p>
            <input 
              type="password" 
              placeholder="7자리 이상 입력"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              className="w-full p-4 bg-white border border-gray-200 rounded-lg text-[15px] placeholder-gray-400 focus:outline-none focus:border-[#E64A19]" 
            />
            {mode === 'signup' && (
              <p className="mt-2 ml-1 text-[11px] text-[#E64A19] font-medium tracking-tight">가이드: 영문, 숫자 포함 7자리 이상 입력해 주세요.</p>
            )}
          </div>
          
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-[#E64A19] text-white text-[16px] font-bold rounded-lg mt-2 flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg shadow-orange-100"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
            {mode === 'login' ? '로그인' : '회원가입 완료'}
          </button>
        </div>
        
        <div className="flex justify-between text-[14px] text-gray-500 mt-5 px-1 pb-10">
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
  const [posts, setPosts] = useState<any[]>(MOCK_POSTS);
  const [loading, setLoading] = useState(false);
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    fetchPosts();
  }, [tab]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });
      
      let finalPosts = MOCK_POSTS;
      if (data && data.length > 0) {
        const formatted = data.map(p => ({
          id: p.id,
          content: p.content,
          images: p.images || [],
          likes: p.likes || 0,
          comments: p.comments || 0,
          tags: p.tags || [],
          author: p.author || {
            name: "방랑자",
            avatar: `https://i.pravatar.cc/150?u=${p.id}`,
            time: "방금 전"
          },
          location: p.location,
          origins: p.origins,
          isRecommended: Math.random() > 0.5 // Mock recommendation for real data
        }));
        finalPosts = [...formatted, ...MOCK_POSTS];
      }

      if (tab === 'recom') {
        setPosts(finalPosts.filter(p => p.isRecommended));
      } else {
        setPosts(finalPosts);
      }
    } catch (err) {
      console.error(err);
      setPosts(tab === 'recom' ? MOCK_POSTS.filter(p => p.isRecommended) : MOCK_POSTS);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-between px-4 pt-6 pb-10">
        <Logo className="h-[28px]" />
        <button className="cursor-pointer hover:bg-gray-50 p-1 rounded-full text-gray-600">
          <Bell className="w-6 h-6" />
        </button>
      </div>
      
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
        {loading && posts.length === 0 ? (
          <div className="flex justify-center p-10"><Loader2 className="w-6 h-6 animate-spin text-gray-300" /></div>
        ) : (
          posts.map((post) => (
            <div key={post.id}>
              <PostCard post={post} navigate={navigate} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function CommunityPage({ navigate }: { navigate: (r: string, p?: any) => void }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [cat, setCat] = useState('전체');

  useEffect(() => {
    fetchCommunityPosts();
  }, [cat]);

  const fetchCommunityPosts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('community_posts')
        .select('*')
        .order('created_at', { ascending: false });
      
      let finalPosts = MOCK_COMMUNITY_POSTS;
      if (data && data.length > 0) {
        finalPosts = [...data, ...MOCK_COMMUNITY_POSTS];
      }

      if (cat !== '전체') {
        setPosts(finalPosts.filter(p => p.category === cat));
      } else {
        setPosts(finalPosts);
      }
    } catch (err) {
      console.error(err);
      setPosts(cat === '전체' ? MOCK_COMMUNITY_POSTS : MOCK_COMMUNITY_POSTS.filter(p => p.category === cat));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-center px-4 py-3 border-b border-gray-100 relative">
        <button className="absolute left-4" onClick={() => navigate('home')}><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold">커뮤니티</h1>
      </div>
      
      <div className="flex gap-4 px-4 pt-2 border-b border-gray-200 overflow-x-auto whitespace-nowrap scrollbar-hide relative text-sm">
        {['전체', '일상.자유', '카페후기', '정보공유', '질문하기'].map(c => (
          <button 
            key={c}
            onClick={() => setCat(c)}
            className={`transition-all pb-2 px-1 -mb-[2px] ${cat === c ? 'font-bold text-black border-b-[3px] border-black' : 'text-gray-400 font-medium'}`}
          >
            {c}
          </button>
        ))}
      </div>
      
      <div className="flex justify-end px-4 py-3 bg-white">
        <button className="flex items-center gap-1.5 text-xs text-gray-500"><CheckCircle className="w-4 h-4 text-gray-300" strokeWidth={1.5} /> 내글보기</button>
      </div>
      
      <div className="flex-1 overflow-y-auto bg-white">
        {loading ? (
          <div className="flex justify-center p-10"><Loader2 className="w-6 h-6 animate-spin text-gray-300" /></div>
        ) : posts.length > 0 ? (
          posts.map((post, idx) => (
            <div 
              key={post.id} 
              className={`px-5 py-8 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`} 
              onClick={() => navigate('community-post-detail', { id: post.id })}
            >
              <p className={`text-[13px] font-bold mb-2 ${
                post.category === '정보공유' ? 'text-blue-500' : 
                post.category === '카페후기' ? 'text-[#E65C3D]' : 'text-gray-500'
              }`}>{post.category}</p>
              <h2 className="text-[17px] font-bold mb-2 tracking-tight">{post.title}</h2>
              <p className="text-[14px] text-gray-600 line-clamp-2 mb-4 leading-relaxed tracking-tight">{post.content}</p>
              <div className="flex items-center justify-between text-[13px] text-gray-400">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[8px] font-bold text-gray-400 uppercase">
                    {post.category?.substring(0, 1) || 'C'}
                  </div> 
                  <span className="font-medium text-gray-600">익명</span>
                  <span>| {new Date(post.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" strokeWidth={2} /> {post.likes || 0}</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" strokeWidth={2} /> 0</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          /* Fallback if no posts in DB */
          <div className="p-10 text-center text-gray-400">등록된 게시글이 없습니다.</div>
        )}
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

function WriteDripNote({ navigate, selection, setSelection }: { navigate: (r: string) => void, selection: any, setSelection: (s: any) => void }) {
  const [images, setImages] = useState<string[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    const currentCount = images.length;
    const newFiles = Array.from(files);
    
    if (currentCount + newFiles.length > 5) {
      setAlertMsg('이미지는 최대 5장까지 선택 가능합니다.');
      return;
    }

    const newImgs = newFiles.map((file: any) => URL.createObjectURL(file));
    setImages(prev => [...prev, ...newImgs]);
  };

  const handleRemoveImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx));
  };

  const handleAddTag = () => {
    if (!tagInput) return;
    const cleanTag = tagInput.replace('#', '').trim();
    if (cleanTag && !tags.includes(cleanTag)) {
      setTags([...tags, cleanTag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleRegister = async () => {
    if (!content) return setAlertMsg('내용을 입력해주세요.');
    setLoading(true);
    try {
      const { error } = await supabase.from('posts').insert({
        content,
        images,
        tags: tags,
        location: selection.cafe,
        origins: selection.origins,
        drip_info: { method: 'V60' }
      });
      if (error) throw error;
      setSelection({ cafe: null, origins: [] });
      navigate('home');
    } catch (err: any) {
      setAlertMsg('등록 중 오류가 발생했습니다: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {alertMsg && <AlertModal message={alertMsg} onClose={() => setAlertMsg('')} />}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={() => navigate('home')}><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold">드립피드 쓰기</h1>
        <button 
          onClick={handleRegister}
          disabled={loading}
          className="text-[#E65C3D] font-bold disabled:opacity-50"
        >
          {loading ? '...' : '등록'}
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto pb-10">
        <div className="p-4 flex gap-3 overflow-x-auto scrollbar-hide">
          <label className="w-20 h-20 shrink-0 border border-gray-200 rounded-xl flex flex-col items-center justify-center gap-1 bg-gray-50 text-gray-400 cursor-pointer hover:bg-gray-100 active:scale-95 transition-all">
            <ImageIcon className="w-6 h-6" />
            <span className="text-xs">{images.length}/5</span>
            <input 
              type="file" 
              multiple 
              accept="image/*" 
              className="hidden" 
              onChange={handleImageUpload} 
            />
          </label>
          
          {images.map((img, idx) => (
            <div key={idx} className="relative shrink-0">
              <img src={img} className="w-20 h-20 object-cover rounded-xl" />
              <button 
                onClick={() => handleRemoveImage(idx)}
                className="absolute -top-2 -right-2 bg-black/50 text-white rounded-full p-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
        
        <div className="px-4 py-2">
          <textarea 
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="오늘의 드립 커피 경험을 공유해주세요.&#13;&#10;향은 어떠셨나요?&#13;&#10;과일 맛이나 고소한 맛이 나셨나요?" 
            className="w-full h-32 resize-none outline-none text-gray-700 placeholder-gray-400"
          ></textarea>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>• 최대 5장 (파일당 10MB 이내)<br/>• JPG, PNG, WEBP 지원</span>
            <span>{content.length}/500</span>
          </div>
        </div>
        
        <div className="border-t-8 border-gray-50">
          <button onClick={() => navigate('search-cafe')} className="w-full flex items-center justify-between p-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center"><MapPin className="w-5 h-5 text-[#E65C3D]" /></div>
              <div className="text-left">
                <p className="font-bold">카페 태그하기</p>
                <p className="text-xs text-gray-500">{selection.cafe ? selection.cafe.name : '어디에서 드셨나요?'}</p>
              </div>
            </div>
            <ChevronLeft className="w-5 h-5 text-gray-400 rotate-180" />
          </button>
          
          <button onClick={() => navigate('search-origin')} className="w-full flex items-center justify-between p-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center"><Globe className="w-5 h-5 text-[#E65C3D]" /></div>
              <div className="text-left">
                <p className="font-bold">원두 원산지</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selection.origins.length > 0 ? (
                    selection.origins.map((o: string) => (
                      <span key={o} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[11px] font-medium">{o}</span>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400">(선택사항)</p>
                  )}
                </div>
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
            {tags.map(t => (
              <span key={t} className="px-3 py-1.5 bg-orange-50 text-[#E65C3D] rounded-md text-sm flex items-center gap-1">
                #{t} <button onClick={() => handleRemoveTag(t)}><X className="w-3 h-3" /></button>
              </span>
            ))}
          </div>
          <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2">
            <span className="text-gray-400 mr-2">#</span>
            <input 
              type="text" 
              placeholder="태그 추가 (예: 꽃향, 약배전)" 
              className="bg-transparent flex-1 outline-none text-sm" 
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddTag()}
            />
            <button onClick={handleAddTag} className="text-[#E65C3D] text-sm font-bold">추가</button>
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
  const [cat, setCat] = useState('일상.자유');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newImgs = Array.from(files).map((file: any) => URL.createObjectURL(file));
    setImages(prev => [...prev, ...newImgs]);
  };

  const handleRegister = async () => {
    if (!title || !content) return alert('제목과 내용을 입력해주세요.');
    setLoading(true);
    try {
      const { error } = await supabase.from('community_posts').insert({
        title,
        content,
        category: cat,
        images,
        likes: 0
      });
      if (error) throw error;
      navigate('community');
    } catch (err: any) {
      alert('등록 중 오류: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={() => navigate('community')}><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold">글 남기기</h1>
        <button 
          onClick={handleRegister}
          disabled={loading}
          className="text-[#E65C3D] font-bold disabled:opacity-50"
        >
          {loading ? '...' : '등록'}
        </button>
      </div>
      
      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="p-4 border-b border-gray-100">
          <p className="font-bold mb-3 text-sm">주제 선택하기</p>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {['일상.자유', '카페후기', '정보공유', '질문하기'].map(c => (
              <button 
                key={c}
                onClick={() => setCat(c)}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${cat === c ? 'bg-[#E65C3D] text-white' : 'bg-gray-100 text-gray-600'}`}
              >{c}</button>
            ))}
          </div>
        </div>
        
        <div className="p-4 border-b border-gray-100 relative">
          <input 
            type="text"
            className="w-full text-lg font-bold outline-none bg-transparent relative z-10" 
            placeholder="제목을 입력해 주세요."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>
        
        <div className="flex-1 p-4">
          <textarea 
            placeholder="커피관련된 일상, 정보공유, 궁금한점 등 자유롭게 나눠주세요." 
            className="w-full h-full resize-none outline-none text-gray-700 placeholder-gray-400"
            value={content}
            onChange={e => setContent(e.target.value)}
          ></textarea>
        </div>

        {images.length > 0 && (
          <div className="flex gap-2 p-4 overflow-x-auto scrollbar-hide">
            {images.map((img, i) => (
              <img key={i} src={img} className="w-20 h-20 rounded-lg object-cover" />
            ))}
          </div>
        )}
        
        <div className="p-4 border-t border-gray-100 flex items-center justify-between">
          <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
            <ImageIcon className="w-5 h-5" /> 
            <span>사진 추가하기</span>
            <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>
      </div>
    </div>
  );
}

function CafeSearch({ navigate, selectedId, setSelection }: { navigate: (r: string, p?: any) => void, selectedId: string | null, setSelection: (s: any) => void }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [cafes, setCafes] = useState<any[]>([]);
  const [showModal, setShowModal] = useState<any>(null);

  useEffect(() => {
    fetchCafes();
  }, []);

  const fetchCafes = async () => {
    const { data } = await supabase.from('cafes').select('*');
    const mockCafes = [
      { id: 'c1', name: '블루보틀 성수', address: '서울 성동구 아차산로 7', img: 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?w=200' },
      { id: 'c2', name: '어니언 안국', address: '서울 종로구 계동길 5', img: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=200' },
      { id: 'c3', name: '테라로사 수영', address: '부산 해운대구 수영로 123', img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200' },
    ];
    setCafes(data && data.length > 0 ? data : mockCafes);
  };

  const filtered = cafes.filter(c => c.name.includes(searchTerm) || c.address.includes(searchTerm));

  const handleSelect = (cafe: any) => {
    setSelection((prev: any) => ({ ...prev, cafe }));
    navigate('write-drip');
  };

  const goToDetail = (cafe: any) => {
    navigate('cafe-location', { ...cafe, fromSearch: true });
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center px-4 py-3 border-b border-gray-100">
        <button onClick={() => navigate('write-drip')}><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold flex-1 text-center pr-10">카페 검색</h1>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 bg-white">
          <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2.5 mb-6">
            <Search className="w-5 h-5 text-gray-400 mr-2" />
            <input 
              type="text" 
              placeholder="카페 이름을 검색하세요." 
              className="bg-transparent flex-1 outline-none text-sm" 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="space-y-4">
            {filtered.map(c => (
              <div key={c.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-3 flex-1 cursor-pointer" onClick={() => goToDetail(c)}>
                  <img src={c.img} className="w-12 h-12 rounded-lg object-cover shadow-sm group-hover:scale-105 transition-transform" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 truncate group-hover:text-[#E65C3D]">{c.name}</p>
                    <p className="text-xs text-gray-500 truncate">{c.address}</p>
                  </div>
                </div>
                
                <button 
                  onClick={() => handleSelect(c)}
                  className={`ml-4 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${selectedId === c.id ? 'bg-[#E65C3D] text-white' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                >
                  {selectedId === c.id ? '선택됨' : '선택'}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center pb-10">
            <p className="text-sm text-gray-500 mb-4">찾으시는 카페가 목록에 없으신가요?</p>
            <button 
              onClick={() => navigate('write-community')}
              className="px-6 py-3 bg-orange-50 text-[#E65C3D] font-bold rounded-lg flex items-center justify-center gap-2 mx-auto hover:bg-orange-100 transition-colors"
            >
              <MapPin className="w-5 h-5" /> 새로운 카페 추가 요청하기
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="absolute inset-0 bg-black/60 z-[100] flex items-center justify-center p-6 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-sm rounded-[24px] overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="relative h-48">
              <img src={showModal.img} className="w-full h-full object-cover" />
              <button 
                onClick={() => setShowModal(null)}
                className="absolute top-4 right-4 w-8 h-8 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-orange-100 text-[#E65C3D] text-[10px] font-bold px-1.5 py-0.5 rounded">CAFE</span>
                <h2 className="text-[20px] font-bold text-gray-900">{showModal.name}</h2>
              </div>
              <p className="text-gray-500 text-[13px] leading-relaxed mb-6">{showModal.address}</p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-[13px] text-gray-700">
                  <div className="w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center"><Bell className="w-4 h-4 text-gray-400" /></div>
                  <span>매일 10:00 - 22:00</span>
                </div>
                <div className="flex items-center gap-3 text-[13px] text-gray-700">
                  <div className="w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center"><Phone className="w-4 h-4 text-gray-400" /></div>
                  <span>02-123-4567</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => { handleSelect(showModal); setShowModal(null); }}
                  className="flex-1 py-4 bg-[#E65C3D] text-white rounded-xl font-bold shadow-lg shadow-orange-100 active:scale-95 transition-all"
                >가게 선택하기</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OriginSelect({ navigate, selectedOrigins, setSelection }: { navigate: (r: string, p?: any) => void, selectedOrigins?: any, setSelection: (s: any) => void }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  
  const regions = [
    { title: '아프리카 (AFRICA)', countries: [
      { name: '에티오피아', flag: '🇪🇹' },
      { name: '케냐', flag: '🇰🇪' },
      { name: '르완다', flag: '🇷🇼' },
      { name: '부룬디', flag: '🇧🇮' },
    ]},
    { title: '중남미 (CENTRAL/SOUTH AMERICA)', countries: [
      { name: '콜롬비아', flag: '🇨🇴' },
      { name: '브라질', flag: '🇧🇷' },
      { name: '과테말라', flag: '🇬🇹' },
      { name: '코스타리카', flag: '🇨🇷' },
    ]},
    { title: '아시아 (ASIA)', countries: [
      { name: '인도네시아', flag: '🇮🇩' },
      { name: '베트남', flag: '🇻🇳' },
      { name: '인도', flag: '🇮🇳' },
    ]}
  ];

  const handleToggle = (name: string) => {
    setSelected(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]);
  };

  const handleComplete = () => {
    setSelection((prev: any) => ({ ...prev, origins: selected }));
    navigate('write-drip');
  };

  const btnText = selected.length === 0 ? '원산지 선택 완료' : 
                  selected.length === 1 ? '원산지 선택 완료' : 
                  `${selected.length}개의 원산지 선택 완료`;

  return (
    <div className="flex flex-col h-full bg-[#FAFAFA]">
      <div className="flex items-center px-4 py-3 bg-white border-b border-gray-100">
        <button onClick={() => navigate('write-drip')} className="mr-4"><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold flex-1 text-center pr-10">원산지 선택</h1>
      </div>
      
      <div className="p-4 bg-white border-b border-gray-100">
        <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2.5">
          <Search className="w-5 h-5 text-gray-400 mr-2" />
          <input 
            type="text" 
            placeholder="국가 또는 지역 검색" 
            className="bg-transparent flex-1 outline-none text-sm" 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {regions.map(r => {
          const filtered = r.countries.filter(c => c.name.includes(searchTerm));
          if (filtered.length === 0) return null;
          return (
            <div key={r.title} className="mb-6">
              <h2 className="text-xs font-bold text-[#D49A6A] mb-3 uppercase">{r.title}</h2>
              <div className="space-y-2">
                {filtered.map(c => (
                  <div 
                    key={c.name} 
                    className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer"
                    onClick={() => handleToggle(c.name)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl border border-gray-200">{c.flag}</div>
                      <span className="font-medium">{c.name}</span>
                    </div>
                    {selected.includes(c.name) ? <CheckCircle className="w-6 h-6 text-[#E65C3D] fill-current" /> : <Circle className="w-6 h-6 text-gray-200" />}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 pb-safe z-50">
        <button 
          onClick={handleComplete}
          className="w-full py-4 bg-[#E65C3D] text-white font-bold rounded-xl shadow-lg active:scale-95 transition-transform"
        >
          {btnText}
        </button>
      </div>
    </div>
  );
}

function PostDetail({ navigate, params }: { navigate: (r: string, p?: any) => void, params: any }) {
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = MOCK_POSTS.find(x => x.id === params.id);
    if (p) {
      setPost(p);
      setLoading(false);
    } else {
      fetchPost();
    }
  }, [params.id]);

  const fetchPost = async () => {
    try {
      const { data, error } = await supabase.from('posts').select('*').eq('id', params.id).single();
      if (error) throw error;
      setPost({
        ...data,
        author: data.author || { name: '방랑자', avatar: 'https://i.pravatar.cc/150?u=x', time: '방금 전' }
      });
    } catch (err) {
      console.error(err);
      setPost(MOCK_POSTS[0]);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !post) return <div className="flex h-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-200" /></div>;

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
                  {post.dripInfo.method.map((m: any, i: number) => (
                    <span key={i} className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-sm font-medium flex items-center gap-1">
                      {i === 0 ? <span className="text-[#E65C3D]">💧</span> : <span className="text-gray-600">☕</span>} {m}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <p className="text-xs text-gray-500 mb-2">사용 원두</p>
                <div className="space-y-2">
                  {post.dripInfo.beans.map((b: any, i: number) => (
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
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if it's mock or real
    const mockIds = [1, 2, 3];
    if (mockIds.includes(params.id)) {
      // Create a temporary mock post based on existing data or simplified version
      setPost({
        id: params.id,
        content: params.id === 2 ? '온라인 드립 클래스 공유...' : '광화문 카페 벌새 후기...',
        title: params.id === 2 ? '온라인 드립 클래스 공유' : '카페 탐방',
        category: params.id === 2 ? '정보공유' : '카페후기',
        likes: 122,
        author: { name: '드립닷컴', avatar: 'https://i.pravatar.cc/150?u=drip', time: '23분전' }
      });
      setLoading(false);
    } else {
      fetchCommunityPost();
    }
  }, [params.id]);

  const fetchCommunityPost = async () => {
    try {
      const { data, error } = await supabase.from('community_posts').select('*').eq('id', params.id).single();
      if (error) throw error;
      setPost({
        ...data,
        author: { name: '익명', avatar: `https://i.pravatar.cc/150?u=${data.id}`, time: new Date(data.created_at).toLocaleDateString() }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !post) return <div className="flex h-full items-center justify-center text-gray-300">로딩 중...</div>;

  const categoryColor = post.category === '정보공유' ? '#007AFF' : post.category === '카페후기' ? '#FFB300' : '#FF3B30';

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white z-10">
        <button onClick={() => navigate('community')}><ChevronLeft className="w-6 h-6" strokeWidth={1.5} /></button>
        <button><Bell className="w-6 h-6 text-gray-600" /></button>
      </div>
      
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-5 py-8">
          <p className="text-[14px] font-bold mb-2" style={{ color: categoryColor }}>{post.category}</p>
          <h2 className="text-[22px] font-bold mb-4 leading-tight">{post.title || post.content.split('\n')[0]}</h2>
          
          <div className="flex items-center justify-between text-[14px] text-gray-500 mb-8">
            <div className="flex items-center gap-2">
              <img src={post.author.avatar} className="w-6 h-6 rounded-full object-cover" /> 
              <span className="font-medium text-black">{post.author.name}</span> 
              <span>{post.author.time}</span>
            </div>
          </div>
          
          <div className="text-[16px] text-gray-800 leading-relaxed mb-8 whitespace-pre-wrap">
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
            <button className="flex items-center gap-1.5"><Heart className="w-5 h-5" strokeWidth={1.5} /> 공감 {post.likes || 0}</button>
            <button className="flex items-center gap-1.5"><MessageCircle className="w-5 h-5" strokeWidth={1.5} /> 댓글 0</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CafeLocation({ navigate, params, setSelection }: { navigate: (r: string, p?: any) => void, params: any, setSelection: (s: any) => void }) {
  const handleSelect = () => {
    setSelection((prev: any) => ({ ...prev, cafe: params }));
    navigate('write-drip');
  };

  const backRoute = params.fromSearch ? 'search-cafe' : 'home';

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Top Image Area */}
      <div className="relative h-[240px] shrink-0">
        <img src={params.img || "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=800"} className="w-full h-full object-cover" />
        <button onClick={() => navigate(backRoute)} className="absolute top-4 left-4 text-white bg-black/20 p-2 rounded-full backdrop-blur-sm">
          <ChevronLeft className="w-7 h-7" />
        </button>
      </div>
      
      {/* Black Info Box */}
      <div className="w-full shrink-0">
        <div className="bg-black text-white px-5 py-3">
          <h1 className="text-[22px] font-bold">{params.name || '카페 정보'}</h1>
        </div>
        <div className="bg-black text-white px-5 py-3 border-t border-gray-800">
          <p className="text-[15px]">{params.address || '주소 정보가 없습니다.'}</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-5 py-8">
        {params.fromSearch && (
          <button 
            onClick={handleSelect}
            className="w-full py-4 bg-[#E65C3D] text-white font-bold rounded-xl shadow-lg mb-8 active:scale-95 transition-transform"
          >
            가게 선택하기
          </button>
        )}
        {/* Location Title & Line */}
        <div className="mb-6">
          <h2 className="text-[26px] font-bold mb-2">Location</h2>
          <div className="w-full h-[2px] bg-black"></div>
        </div>
        
        {/* Map Area */}
        <div className="relative h-[200px] bg-gray-100 mb-6 border border-gray-200 overflow-hidden rounded-xl">
          {/* Mock Map Image */}
          <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/5 flex items-center justify-center text-gray-500 font-medium"></div>
          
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
    await supabase.auth.signOut();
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
  const [selection, setSelection] = useState({ cafe: null as any, origins: [] as string[] });

  const navigate = (newRoute: string, newParams: any = {}) => {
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
          {route === 'write-drip' && <WriteDripNote navigate={navigate} selection={selection} setSelection={setSelection} />}
          {route === 'write-community' && <WriteCommunity navigate={navigate} />}
          {route === 'search-cafe' && <CafeSearch navigate={navigate} selectedId={selection.cafe?.id} setSelection={setSelection} />}
          {route === 'search-origin' && <OriginSelect navigate={navigate} selectedOrigins={selection.origins} setSelection={setSelection} />}
          {route === 'post-detail' && <PostDetail navigate={navigate} params={params} />}
          {route === 'community-post-detail' && <CommunityPostDetail navigate={navigate} params={params} />}
          {route === 'cafe-location' && <CafeLocation navigate={navigate} params={params} setSelection={setSelection} />}
          {route === 'my' && <MyPage navigate={navigate} user={user} />}
          {route === 'admin' && <AdminDashboard navigate={navigate} />}
        </div>

        {/* Bottom Nav - 로그인 후 메인 탭에서만 표시 */}
        {['home', 'community', 'my'].includes(route) && <BottomNav route={route} navigate={navigate} />}
      </div>
    </div>
  );
}


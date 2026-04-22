import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const app = express();
const PORT = process.env.SERVER_PORT || 5050;

// Supabase 클라이언트 초기화
const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY!;
export const supabase = createClient(supabaseUrl, supabaseKey);

// 미들웨어
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }));
app.use(express.json());

// ─── 헬스체크 ────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 게시글 (드립피드) ───────────────────────────────
app.get('/api/posts', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles(username, avatar_url)
      `)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;
    res.json({ data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/posts', async (req, res) => {
  try {
    const { content, tags, images, drip_info, cafe_id } = req.body;
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: '인증이 필요합니다.' });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: '유효하지 않은 토큰입니다.' });

    const { data, error } = await supabase
      .from('posts')
      .insert({ content, tags, images, drip_info, cafe_id, user_id: user.id })
      .select()
      .single();

    if (error) throw error;
    res.json({ data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── 커뮤니티 게시글 ─────────────────────────────────
app.get('/api/community', async (req, res) => {
  try {
    const category = req.query.category as string;
    let query = supabase
      .from('community_posts')
      .select(`*, profiles(username, avatar_url)`)
      .order('created_at', { ascending: false })
      .limit(20);

    if (category && category !== '전체') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw error;
    res.json({ data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── 좋아요 ──────────────────────────────────────────
app.post('/api/posts/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: '인증이 필요합니다.' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: '유효하지 않은 토큰입니다.' });

    // 이미 좋아요한 경우 취소, 아니면 추가
    const { data: existing } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', id)
      .eq('user_id', user.id)
      .single();

    if (existing) {
      await supabase.from('likes').delete().eq('id', existing.id);
      res.json({ liked: false });
    } else {
      await supabase.from('likes').insert({ post_id: id, user_id: user.id });
      res.json({ liked: true });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Admin: 통계 대시보드 ────────────────────────────
app.get('/api/admin/stats', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: '인증이 필요합니다.' });

    const [usersResult, postsResult, communityResult] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('posts').select('id', { count: 'exact', head: true }),
      supabase.from('community_posts').select('id', { count: 'exact', head: true }),
    ]);

    res.json({
      users: usersResult.count ?? 0,
      posts: postsResult.count ?? 0,
      community: communityResult.count ?? 0,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Admin: 사용자 관리 ──────────────────────────────
app.get('/api/admin/users', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.json({ data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('profiles').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Admin: 게시글 관리 ──────────────────────────────
app.get('/api/admin/posts', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(`*, profiles(username)`)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.json({ data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT as number, '127.0.0.1', () => {
  console.log(`\n🚀 Dreep2 Admin API Server running on http://127.0.0.1:${PORT}`);
  console.log(`   Health check: http://127.0.0.1:${PORT}/api/health\n`);
});

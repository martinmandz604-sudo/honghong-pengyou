import Link from 'next/link';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { Heart, ArrowLeft } from 'lucide-react';
import GenerateArticleButton from '@/components/GenerateArticleButton';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  created_at: string;
}

async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('blog_posts')
      .select('id, title, summary, content, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch blog posts:', error.message);
      return [];
    }

    return (data as BlogPost[]) || [];
  } catch (err) {
    console.error('Failed to fetch blog posts:', err);
    return [];
  }
}

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-rose-500 hover:text-rose-600 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回游戏</span>
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            恋爱攻略
          </h1>
          <p className="text-gray-600">
            哄人技巧 · 沟通指南 · 恋爱生存手册
          </p>
        </div>

        {/* Blog Posts */}
        {posts.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无文章</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.id}`}
                className="group block"
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 h-full border border-white/50 hover:-translate-y-1">
                  <h2 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-rose-500 transition-colors line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
                    {post.summary}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      {new Date(post.created_at).toLocaleDateString('zh-CN')}
                    </span>
                    <span className="text-rose-500 text-sm group-hover:translate-x-1 transition-transform">
                      阅读 →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12">
          <GenerateArticleButton />
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 mt-4 bg-gradient-to-r from-rose-400 to-pink-400 text-white rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            <Heart className="w-4 h-4" />
            去哄哄模拟器试试
          </Link>
        </div>
      </div>
    </div>
  );
}

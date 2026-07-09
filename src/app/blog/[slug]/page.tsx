import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { ArrowLeft, Heart, Calendar } from 'lucide-react';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  created_at: string;
}

async function getBlogPost(id: string): Promise<BlogPost | null> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('blog_posts')
      .select('id, title, summary, content, created_at')
      .eq('id', parseInt(id))
      .maybeSingle();

    if (error) {
      console.error('Failed to fetch blog post:', error.message);
      return null;
    }

    return data as BlogPost | null;
  } catch (err) {
    console.error('Failed to fetch blog post:', err);
    return null;
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  // Parse content into paragraphs
  const paragraphs = post.content
    .split('\n\n')
    .filter((p) => p.trim().length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Back Button */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-rose-500 hover:text-rose-600 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回列表</span>
        </Link>

        {/* Article */}
        <article className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 md:p-10 shadow-sm border border-white/50">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
              {post.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(post.created_at).toLocaleDateString('zh-CN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
          </header>

          {/* Content */}
          <div className="prose prose-gray max-w-none">
            {paragraphs.map((paragraph, index) => {
              // Check if it's a heading (starts with ** and ends with **)
              if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                const text = paragraph.slice(2, -2);
                return (
                  <h2
                    key={index}
                    className="text-xl font-bold text-gray-800 mt-8 mb-4"
                  >
                    {text}
                  </h2>
                );
              }

              // Check if it contains bold text
              if (paragraph.includes('**')) {
                const parts = paragraph.split(/\*\*([^*]+)\*\*/g);
                return (
                  <p key={index} className="text-gray-700 leading-relaxed mb-4">
                    {parts.map((part, i) =>
                      i % 2 === 1 ? (
                        <strong key={i} className="font-bold text-gray-800">
                          {part}
                        </strong>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    )}
                  </p>
                );
              }

              // Check if it's a list item
              if (paragraph.startsWith('- ') || paragraph.startsWith('❌') || paragraph.startsWith('✅')) {
                return (
                  <p key={index} className="text-gray-700 leading-relaxed mb-2 pl-4">
                    {paragraph}
                  </p>
                );
              }

              // Regular paragraph
              return (
                <p key={index} className="text-gray-700 leading-relaxed mb-4">
                  {paragraph}
                </p>
              );
            })}
          </div>

          {/* Footer */}
          <footer className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link
                href="/blog"
                className="text-rose-500 hover:text-rose-600 transition-colors"
              >
                ← 查看更多文章
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-400 to-pink-400 text-white rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105"
              >
                <Heart className="w-4 h-4" />
                去哄哄模拟器试试
              </Link>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}

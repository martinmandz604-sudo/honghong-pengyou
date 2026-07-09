import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/ToastProvider';

export const metadata: Metadata = {
  title: '哄哄模拟器 - AI 情侣互动游戏',
  description:
    'AI 扮演生气的对象，你能在 10 轮内把 TA 哄好吗？选择你的回应，看对方的反应，有趣的互动体验！',
  openGraph: {
    title: '哄哄模拟器',
    description: 'AI 扮演生气的对象，你能在 10 轮内把 TA 哄好吗？',
    type: 'website',
    locale: 'zh_CN',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

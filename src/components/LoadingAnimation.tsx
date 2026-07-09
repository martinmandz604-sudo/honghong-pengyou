'use client';

interface LoadingAnimationProps {
  gender: 'female' | 'male';
}

export default function LoadingAnimation({ gender }: LoadingAnimationProps) {
  const label = gender === 'female' ? '她' : '他';

  return (
    <div className="flex items-center gap-2 px-4 py-3">
      <span className="inline-block animate-bounce text-xl">💗</span>
      <span className="text-sm text-gray-400">{label}正在思考...</span>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError('');

    const fakeEmail = `${username}.jeonggakbo@gmail.com`;

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: fakeEmail,
      password: password,
    });

    setLoading(false);

    if (loginError) {
      setError('아이디 또는 비밀번호가 올바르지 않아요.');
      return;
    }

    router.push('/dashboard');
  };

  return (
    <main className="min-h-screen bg-navy-deep text-chalk flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <Header variant="sub" />

        <div className="bg-navy border border-white/10 rounded-xl p-6">
          <h1 className="font-display font-extrabold text-2xl mb-2">
            판매자 로그인
          </h1>
          <p className="text-sm text-gray-400 mb-6">
            가입 시 사용한 아이디와 비밀번호를 입력하세요.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">아이디</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="아이디"
                className="w-full bg-navy-deep border border-white/10 rounded-lg px-3 py-2 text-sm placeholder:text-gray-400"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">
                비밀번호
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호"
                className="w-full bg-navy-deep border border-white/10 rounded-lg px-3 py-2 text-sm placeholder:text-gray-400"
              />
            </div>

            {error && <p className="text-stub-red text-xs">{error}</p>}

            <button
              onClick={handleLogin}
              disabled={!username || !password || loading}
              className="w-full bg-floodlight text-navy-deep font-bold rounded-lg py-2 mt-2 disabled:opacity-40"
            >
              {loading ? '로그인 중...' : '로그인'}
            </button>

            <a
              href="/sell"
              className="block text-center text-xs text-gray-400 mt-3"
            >
              아직 계정이 없으신가요? 판매자 가입하기
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

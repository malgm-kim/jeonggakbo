'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type HeaderProps = {
  variant: 'home' | 'sub';
  title?: string;
};

export default function Header({ variant, title }: HeaderProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const checkLogin = async () => {
      const { data } = await supabase.auth.getUser();
      setIsLoggedIn(!!data.user);
      setChecked(true);
    };
    checkLogin();
  }, []);

  if (variant === 'home') {
    return (
      <div className="flex justify-between items-center mb-5">
        <h1 className="font-display font-extrabold text-2xl tracking-wide flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-floodlight inline-block" />
          정가크보
        </h1>
        <div className="flex gap-2">
          {!checked ? null : isLoggedIn ? (
            <a
              href="/dashboard"
              className="bg-floodlight text-navy-deep text-sm font-bold rounded px-4 py-2"
            >
              마이페이지
            </a>
          ) : (
            <>
              <a
                href="/login"
                className="border border-white/10 text-gray-400 text-sm font-bold rounded px-3 py-2"
              >
                로그인
              </a>
              <a
                href="/sell"
                className="bg-floodlight text-navy-deep text-sm font-bold rounded px-4 py-2"
              >
                판매하기
              </a>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-3">
      <a href="/" className="inline-block text-xs text-gray-400 mb-3">
        ← 메인화면으로
      </a>
      {title && (
        <h1 className="font-display font-extrabold text-xl">{title}</h1>
      )}
    </div>
  );
}

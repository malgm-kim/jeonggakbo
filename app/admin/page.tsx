'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';
import Toast from '../../components/Toast';

type Seller = {
  id: number;
  username: string;
  phone: string;
  thread_id: string;
  team: string;
  status: string;
  auth_id: string;
};

export default function Admin() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        router.push('/login');
        return;
      }

      const { data: adminRow } = await supabase
        .from('admins')
        .select('id')
        .eq('auth_id', userData.user.id)
        .maybeSingle();

      if (!adminRow) {
        router.push('/');
        return;
      }

      setIsAdmin(true);
      setChecking(false);
      await loadSellers();
    };

    checkAdmin();
  }, [router]);

  const loadSellers = async () => {
    const { data } = await supabase
      .from('seller')
      .select('*')
      .order('created_at', { ascending: false });
    setSellers(data || []);
  };

  const handleDecision = async (id: number, newStatus: string) => {
    await supabase.from('seller').update({ status: newStatus }).eq('id', id);
    await loadSellers();
    showToast(newStatus === 'approved' ? '승인했어요' : '반려했어요');
  };

  if (checking) {
    return (
      <main className="min-h-screen bg-navy-deep text-chalk flex items-center justify-center">
        <p className="text-sm text-gray-400">확인 중...</p>
      </main>
    );
  }

  if (!isAdmin) return null;

  const pending = sellers.filter((s) => s.status === 'pending');
  const others = sellers.filter((s) => s.status !== 'pending');

  return (
    <main className="min-h-screen bg-navy-deep text-chalk p-6">
      <Toast message={toastMessage} />
      <div className="max-w-sm mx-auto">
        <Header variant="sub" title="가입 승인 관리" />

        <h2 className="font-bold text-sm mb-3 mt-4 text-floodlight">
          대기중 ({pending.length})
        </h2>

        {pending.length === 0 && (
          <p className="text-sm text-gray-400 mb-6">대기중인 신청이 없어요.</p>
        )}

        <div className="space-y-3 mb-8">
          {pending.map((s) => (
            <div
              key={s.id}
              className="bg-navy border border-floodlight/30 rounded-lg p-4"
            >
              <div className="font-bold text-sm">{s.username}</div>
              <div className="text-xs text-gray-400 mt-1">
                휴대폰: {s.phone}
              </div>
              <div className="text-xs text-gray-400">스레드: {s.thread_id}</div>
              <div className="text-xs text-gray-400">응원팀: {s.team}</div>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleDecision(s.id, 'approved')}
                  className="flex-1 bg-grass text-chalk text-sm font-bold rounded-lg py-2"
                >
                  승인
                </button>
                <button
                  onClick={() => handleDecision(s.id, 'rejected')}
                  className="flex-1 border border-stub-red text-stub-red text-sm font-bold rounded-lg py-2"
                >
                  반려
                </button>
              </div>
            </div>
          ))}
        </div>

        <h2 className="font-bold text-sm mb-3 text-gray-400">
          처리완료 ({others.length})
        </h2>
        <div className="space-y-2">
          {others.map((s) => (
            <div
              key={s.id}
              className="bg-navy border border-white/10 rounded-lg p-3 text-sm flex justify-between items-center"
            >
              <div>
                <div className="font-bold">{s.username}</div>
                <div className="text-xs text-gray-400">{s.team}</div>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded-full font-mono ${
                  s.status === 'approved'
                    ? 'bg-grass/20 text-green-400'
                    : 'bg-stub-red/20 text-red-400'
                }`}
              >
                {s.status === 'approved' ? '승인됨' : '반려됨'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

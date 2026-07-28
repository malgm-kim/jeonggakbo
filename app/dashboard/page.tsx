'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';
import Toast from '../../components/Toast';

const games = ['LG vs KIA · 8/14', 'LG vs 두산 · 8/16', 'LG vs SSG · 8/20'];
const seatGrades = ['외야 응원석', '내야 지정석', '테이블석', '1루 응원석'];
const cardGrades = ['일반', '홀로그램', '레전드', '사인카드'];
const statusOptions = [
  { value: 'active', label: '판매중' },
  { value: 'reserved', label: '예약중' },
  { value: 'completed', label: '판매완료' },
  { value: 'hidden', label: '숨김' },
];

type Listing = {
  id: number;
  type: string;
  game_option: string | null;
  seat_grade: string | null;
  player_name: string | null;
  card_grade: string | null;
  image_url: string | null;
  status: string | null;
};

export default function Dashboard() {
  const router = useRouter();
  const [loadingUser, setLoadingUser] = useState(true);
  const [seller, setSeller] = useState<any>(null);
  const [listings, setListings] = useState<Listing[]>([]);

  const [type, setType] = useState<'ticket' | 'photocard'>('ticket');
  const [gameOption, setGameOption] = useState('');
  const [seatGrade, setSeatGrade] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [cardGrade, setCardGrade] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        router.push('/login');
        return;
      }

      const { data: sellerData } = await supabase
        .from('seller')
        .select('*')
        .eq('auth_id', userData.user.id)
        .single();

      setSeller(sellerData);

      if (sellerData?.status === 'approved') {
        await refreshListings(userData.user.id);
      }

      setLoadingUser(false);
    };

    load();
  }, [router]);

  const refreshListings = async (authId: string) => {
    const { data: listingData } = await supabase
      .from('listing')
      .select('*')
      .eq('seller_auth_id', authId);
    setListings(listingData || []);
  };

  const handleStatusChange = async (listingId: number, newStatus: string) => {
    await supabase
      .from('listing')
      .update({ status: newStatus })
      .eq('id', listingId);
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user) {
      await refreshListings(userData.user.id);
    }
    showToast('상태가 변경됐어요');
  };

  const handleAddListing = async () => {
    setSubmitting(true);
    setUploadError('');

    const { data: userData } = await supabase.auth.getUser();
    const authId = userData.user?.id;
    if (!authId) return;

    if (type === 'photocard' && !imageFile) {
      setUploadError('포토카드는 사진을 반드시 첨부해야 해요.');
      setSubmitting(false);
      return;
    }

    let imageUrl: string | null = null;

    if (type === 'photocard' && imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${authId}-${Date.now()}.${fileExt}`;

      const { error: uploadErr } = await supabase.storage
        .from('photocards')
        .upload(fileName, imageFile);

      if (uploadErr) {
        setUploadError('사진 업로드 실패: ' + uploadErr.message);
        setSubmitting(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('photocards')
        .getPublicUrl(fileName);

      imageUrl = publicUrlData.publicUrl;
    }

    const { error } = await supabase.from('listing').insert({
      seller_auth_id: authId,
      type,
      game_option: type === 'ticket' ? gameOption : null,
      seat_grade: type === 'ticket' ? seatGrade : null,
      player_name: type === 'photocard' ? playerName : null,
      card_grade: type === 'photocard' ? cardGrade : null,
      image_url: imageUrl,
      status: 'active',
    });

    setSubmitting(false);

    if (!error) {
      await refreshListings(authId);
      setGameOption('');
      setSeatGrade('');
      setPlayerName('');
      setCardGrade('');
      setImageFile(null);
      showToast('등록됐어요!');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loadingUser) {
    return (
      <main className="min-h-screen bg-navy-deep text-chalk p-6">
        <div className="max-w-sm mx-auto animate-pulse space-y-4">
          <div className="h-4 bg-white/10 rounded w-24" />
          <div className="h-24 bg-white/5 rounded-lg" />
          <div className="h-40 bg-white/5 rounded-lg" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-navy-deep text-chalk p-6">
      <Toast message={toastMessage} />

      <div className="max-w-sm mx-auto">
        <Header variant="sub" />

        <div className="flex justify-between items-center mb-6">
          <h1 className="font-display font-extrabold text-xl">
            내 판매 대시보드
          </h1>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-400 border border-white/10 rounded-lg px-3 py-1.5"
          >
            로그아웃
          </button>
        </div>

        {seller?.status !== 'approved' && (
          <div className="bg-navy border border-floodlight/30 rounded-lg p-4 text-center">
            <div className="text-2xl mb-2">⏳</div>
            <div className="font-bold text-floodlight text-sm mb-1">
              승인 대기중
            </div>
            <p className="text-xs text-gray-400">
              승인이 완료되면 티켓/포토카드를 등록할 수 있어요.
            </p>
          </div>
        )}

        {seller?.status === 'approved' && (
          <>
            <div className="bg-navy border border-white/10 rounded-lg p-4 mb-6">
              <h2 className="font-bold text-sm mb-3">새 상품 등록</h2>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setType('ticket')}
                  className={`flex-1 text-sm py-2 rounded-lg border ${
                    type === 'ticket'
                      ? 'bg-floodlight/15 border-floodlight text-floodlight font-bold'
                      : 'border-white/10 text-gray-400'
                  }`}
                >
                  티켓
                </button>
                <button
                  onClick={() => setType('photocard')}
                  className={`flex-1 text-sm py-2 rounded-lg border ${
                    type === 'photocard'
                      ? 'bg-floodlight/15 border-floodlight text-floodlight font-bold'
                      : 'border-white/10 text-gray-400'
                  }`}
                >
                  포토카드
                </button>
              </div>

              {type === 'ticket' && (
                <div className="space-y-3">
                  <select
                    value={gameOption}
                    onChange={(e) => setGameOption(e.target.value)}
                    className="w-full bg-navy-deep border border-white/10 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">경기 선택</option>
                    {games.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>

                  <select
                    value={seatGrade}
                    onChange={(e) => setSeatGrade(e.target.value)}
                    className="w-full bg-navy-deep border border-white/10 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">좌석 등급 선택</option>
                    {seatGrades.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {type === 'photocard' && (
                <div className="space-y-3">
                  <input
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="선수 이름"
                    className="w-full bg-navy-deep border border-white/10 rounded-lg px-3 py-2 text-sm placeholder:text-gray-400"
                  />
                  <select
                    value={cardGrade}
                    onChange={(e) => setCardGrade(e.target.value)}
                    className="w-full bg-navy-deep border border-white/10 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">카드 등급 선택</option>
                    {cardGrades.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">
                      카드 사진 (필수)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setImageFile(e.target.files?.[0] || null)
                      }
                      className="w-full text-xs text-gray-400"
                    />
                  </div>

                  {uploadError && (
                    <p className="text-stub-red text-xs">{uploadError}</p>
                  )}
                </div>
              )}

              <button
                onClick={handleAddListing}
                disabled={
                  submitting ||
                  (type === 'ticket'
                    ? !gameOption || !seatGrade
                    : !playerName || !cardGrade || !imageFile)
                }
                className="w-full bg-floodlight text-navy-deep font-bold rounded-lg py-2 mt-4 disabled:opacity-40"
              >
                {submitting ? '등록 중...' : '등록하기'}
              </button>
            </div>

            <h2 className="font-bold text-sm mb-3">
              내가 등록한 상품 ({listings.length})
            </h2>
            <div className="space-y-2">
              {listings.map((l) => (
                <div
                  key={l.id}
                  className="bg-navy border border-white/10 rounded-lg p-3 text-sm"
                >
                  <div className="flex gap-3 items-center mb-3">
                    {l.image_url && (
                      <img
                        src={l.image_url}
                        alt=""
                        className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                      />
                    )}
                    <div>
                      {l.type === 'ticket' ? (
                        <>
                          <div className="font-bold">{l.game_option}</div>
                          <div className="text-xs text-gray-400">
                            {l.seat_grade}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-bold">{l.player_name}</div>
                          <div className="text-xs text-gray-400">
                            {l.card_grade}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <select
                    value={l.status || 'active'}
                    onChange={(e) => handleStatusChange(l.id, e.target.value)}
                    className="w-full bg-navy-deep border border-white/10 rounded-lg px-3 py-1.5 text-xs"
                  >
                    {statusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';

export default function Sell() {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [threadId, setThreadId] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [usernameStatus, setUsernameStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken'
  >('idle');
  let usernameTimer: ReturnType<typeof setTimeout>;

  const teams = [
    'LG',
    '두산',
    'KIA',
    '삼성',
    '롯데',
    'SSG',
    'KT',
    '한화',
    'NC',
    '키움',
  ];

  const validatePhone = (value: string) => {
    const phoneRegex = /^01[0-9]-?\d{3,4}-?\d{4}$/;
    if (value && !phoneRegex.test(value)) {
      setPhoneError('올바른 휴대폰 번호 형식이 아니에요 (예: 010-1234-5678)');
    } else {
      setPhoneError('');
    }
  };

  const validatePassword = (value: string) => {
    if (value && value.length < 6) {
      setPasswordError('비밀번호는 6자 이상이어야 해요');
    } else {
      setPasswordError('');
    }
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    setUsernameStatus('idle');

    clearTimeout(usernameTimer);

    if (!value || value.length < 2) return;

    usernameTimer = setTimeout(async () => {
      setUsernameStatus('checking');

      const { data } = await supabase
        .from('username_check')
        .select('username')
        .eq('username', value)
        .maybeSingle();

      setUsernameStatus(data ? 'taken' : 'available');
    }, 500);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    const fakeEmail = `${username}.jeonggakbo@gmail.com`;

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: fakeEmail,
      password: password,
    });

    if (signUpError || !data.user) {
      setLoading(false);
      setError('가입 중 문제가 생겼어요: ' + signUpError?.message);
      return;
    }

    const { error: insertError } = await supabase.from('seller').insert({
      auth_id: data.user.id,
      username,
      phone,
      thread_id: threadId,
      team: selectedTeam,
      status: 'pending',
    });

    setLoading(false);

    if (insertError) {
      setError('저장 중 문제가 생겼어요: ' + insertError.message);
      return;
    }

    setStep(3);
  };

  return (
    <main className="min-h-screen bg-navy-deep text-chalk flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <Header variant="sub" />

        <div className="bg-navy border border-white/10 rounded-xl p-6">
          {step === 1 && (
            <>
              <h1 className="font-display font-extrabold text-2xl mb-2">
                정가크보 시작하기
              </h1>
              <p className="text-sm text-gray-400 mb-6">
                실제 팬 여부 확인을 위해 SNS 프로필을 함께 등록해주세요.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    아이디
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="로그인에 사용할 아이디"
                    className={`w-full bg-navy-deep border rounded-lg px-3 py-2 text-sm placeholder:text-gray-400 ${
                      usernameStatus === 'taken'
                        ? 'border-stub-red'
                        : 'border-white/10'
                    }`}
                  />
                  {usernameStatus === 'checking' && (
                    <p className="text-gray-400 text-xs mt-1">확인 중...</p>
                  )}
                  {usernameStatus === 'available' && (
                    <p className="text-green-400 text-xs mt-1">
                      ✓ 사용 가능한 아이디예요
                    </p>
                  )}
                  {usernameStatus === 'taken' && (
                    <p className="text-stub-red text-xs mt-1">
                      이미 사용 중인 아이디예요
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    비밀번호
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      validatePassword(e.target.value);
                    }}
                    placeholder="6자 이상 입력"
                    className={`w-full bg-navy-deep border rounded-lg px-3 py-2 text-sm placeholder:text-gray-400 ${
                      passwordError ? 'border-stub-red' : 'border-white/10'
                    }`}
                  />
                  {passwordError && (
                    <p className="text-stub-red text-xs mt-1">
                      {passwordError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    휴대폰 번호
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      validatePhone(e.target.value);
                    }}
                    placeholder="010-0000-0000"
                    className={`w-full bg-navy-deep border rounded-lg px-3 py-2 text-sm placeholder:text-gray-400 ${
                      phoneError ? 'border-stub-red' : 'border-white/10'
                    }`}
                  />
                  {phoneError && (
                    <p className="text-stub-red text-xs mt-1">{phoneError}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    스레드 아이디
                  </label>
                  <input
                    type="text"
                    value={threadId}
                    onChange={(e) => setThreadId(e.target.value)}
                    placeholder="@your_id"
                    className="w-full bg-navy-deep border border-white/10 rounded-lg px-3 py-2 text-sm placeholder:text-gray-400"
                  />
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={
                    !username ||
                    !password ||
                    !phone ||
                    !threadId ||
                    !!phoneError ||
                    !!passwordError ||
                    usernameStatus !== 'available'
                  }
                  className="w-full bg-floodlight text-navy-deep font-bold rounded-lg py-2 mt-2 disabled:opacity-40"
                >
                  다음
                </button>

                <p className="text-center text-xs text-gray-400 mt-3">
                  가입 시{' '}
                  <a href="/terms" className="underline">
                    이용약관
                  </a>{' '}
                  및{' '}
                  <a href="/privacy" className="underline">
                    개인정보처리방침
                  </a>
                  에 동의하게 됩니다.
                </p>

                <a
                  href="/login"
                  className="block text-center text-xs text-gray-400 mt-3"
                >
                  이미 계정이 있으신가요? 로그인하기
                </a>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="font-display font-extrabold text-2xl mb-2">
                응원하는 팀을 선택하세요
              </h1>
              <p className="text-sm text-gray-400 mb-6">
                선택한 팀 기준으로 티켓·포토카드 피드가 정리됩니다.
              </p>

              <div className="grid grid-cols-3 gap-2 mb-6">
                {teams.map((team) => (
                  <button
                    key={team}
                    onClick={() => setSelectedTeam(team)}
                    className={`text-center rounded-lg py-3 text-sm border ${
                      selectedTeam === team
                        ? 'bg-grass/20 border-grass font-bold'
                        : 'border-white/10 text-gray-400'
                    }`}
                  >
                    {team}
                  </button>
                ))}
              </div>

              {error && <p className="text-stub-red text-xs mb-3">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={!selectedTeam || loading}
                className="w-full bg-floodlight text-navy-deep font-bold rounded-lg py-2 disabled:opacity-40"
              >
                {loading ? '저장 중...' : '가입 신청 제출'}
              </button>
            </>
          )}

          {step === 3 && (
            <div className="text-center py-6">
              <div className="text-3xl mb-3">⏳</div>
              <h1 className="font-display font-extrabold text-lg text-floodlight mb-2">
                승인 대기중
              </h1>
              <p className="text-sm text-gray-400">
                등록하신 SNS 프로필을 기준으로 실제 팬 여부를 확인하고 있어요.
                <br />
                보통 영업일 기준 1~2일 이내 완료됩니다.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

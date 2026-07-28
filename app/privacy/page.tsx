'use client';

import { useRouter } from 'next/navigation';

export default function Privacy() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-navy-deep text-chalk p-6">
      <div className="max-w-sm mx-auto">
        <button
          onClick={() => router.back()}
          className="inline-block text-xs text-gray-400 mb-3"
        >
          ← 뒤로가기
        </button>

        <h1 className="font-display font-extrabold text-xl mb-4">
          개인정보처리방침
        </h1>

        <div className="text-sm text-gray-400 space-y-4 leading-relaxed">
          <section>
            <h2 className="text-chalk font-bold mb-1">1. 수집하는 정보</h2>
            <p>아이디, 휴대폰 번호, 스레드 아이디, 응원팀 정보를 수집합니다.</p>
          </section>
          <section>
            <h2 className="text-chalk font-bold mb-1">2. 이용 목적</h2>
            <p>
              판매자 실명 확인 및 승인 심사, 거래 중개를 위한 연락처 제공
              목적으로만 사용됩니다.
            </p>
          </section>
          <section>
            <h2 className="text-chalk font-bold mb-1">3. 보관 기간</h2>
            <p>
              회원 탈퇴 시 즉시 삭제되며, 관계 법령에 따라 일정 기간 보관이
              필요한 경우 그 기간 동안 보관됩니다.
            </p>
          </section>
          <section>
            <h2 className="text-chalk font-bold mb-1">4. 제3자 제공</h2>
            <p>
              구매 문의 시 판매자의 스레드 아이디만 구매자에게 노출되며, 그 외
              개인정보는 제3자에게 제공되지 않습니다.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

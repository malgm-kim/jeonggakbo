'use client';

import { useRouter } from 'next/navigation';

export default function Terms() {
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

        <h1 className="font-display font-extrabold text-xl mb-4">이용약관</h1>

        <div className="text-sm text-gray-400 space-y-4 leading-relaxed">
          <section>
            <h2 className="text-chalk font-bold mb-1">1. 서비스 성격</h2>
            <p>
              정가크보는 야구 티켓 및 포토카드의 개인 간 정가 거래를 중개하는
              정보 게시 서비스입니다. 결제, 배송을 대행하지 않으며, 거래는
              이용자 간 직접 이루어집니다.
            </p>
          </section>
          <section>
            <h2 className="text-chalk font-bold mb-1">2. 정가 원칙</h2>
            <p>
              판매자는 등록된 상품을 정가로만 양도해야 하며, 정가를 초과한
              거래를 시도할 경우 이용이 제한될 수 있습니다.
            </p>
          </section>
          <section>
            <h2 className="text-chalk font-bold mb-1">3. 판매자 승인</h2>
            <p>
              판매자로 활동하려면 실제 팬 여부 확인을 위한 심사를 거쳐야 하며,
              정가크보는 심사 결과에 따라 승인을 거부할 수 있습니다.
            </p>
          </section>
          <section>
            <h2 className="text-chalk font-bold mb-1">4. 책임의 한계</h2>
            <p>
              정가크보는 이용자 간 거래에 대한 당사자가 아니며, 거래 과정에서
              발생하는 분쟁에 대해 직접적인 책임을 지지 않습니다.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

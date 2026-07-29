"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Header from "../components/Header";


type Listing = {
  id: number;
  type: string;
  game_option: string | null;
  seat_grade: string | null;
  player_name: string | null;
  card_grade: string | null;
  image_url: string | null;
  status: string | null;
  seller: {
    thread_id: string;
    team: string;
  } | null;
};

export default function Home() {
  const [tab, setTab] = useState<"ticket" | "photocard">("ticket");
  const [listings, setListings] = useState<Listing[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [splashVisible, setSplashVisible] = useState(true);
const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);

      const { data: approvedSellers } = await supabase
      .from("public_sellers")
      .select("auth_id, thread_id, team");

      const sellerMap = new Map(
        (approvedSellers || []).map((s) => [s.auth_id, s])
      );

      const { data: allListings } = await supabase.from("listing").select("*");

      const statusOrder: Record<string, number> = {
        active: 0,
        reserved: 1,
        completed: 2,
      };

      const merged = (allListings || [])
        .filter((l) => sellerMap.has(l.seller_auth_id))
        .filter((l) => (l.status || "active") !== "hidden")
        .map((l) => ({
          ...l,
          seller: sellerMap.get(l.seller_auth_id) || null,
        }))
        .sort((a, b) => {
          const orderA = statusOrder[a.status || "active"] ?? 99;
          const orderB = statusOrder[b.status || "active"] ?? 99;
          return orderA - orderB;
        });

      setListings(merged);
      setLoading(false);
    };

    fetchListings();
  }, []);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashFading(true), 600);
    const removeTimer = setTimeout(() => setSplashVisible(false), 950);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  const filtered = listings
    .filter((l) => l.type === tab)
    .filter((l) => {
      if (!search.trim()) return true;
      const keyword = search.trim().toLowerCase();
      const team = l.seller?.team?.toLowerCase() || "";
      const player = l.player_name?.toLowerCase() || "";
      return team.includes(keyword) || player.includes(keyword);
    });

  return (
    <main className="min-h-screen bg-navy-deep text-chalk p-6">
        {splashVisible && (
      <div
        className={`fixed inset-0 z-[100] bg-navy-deep flex items-center justify-center transition-opacity duration-300 ${
          splashFading ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-floodlight inline-block" />
          <span className="font-display font-extrabold text-3xl tracking-wide">
            정가크보
          </span>
        </div>
      </div>
    )}
      <div className="max-w-sm mx-auto">
      <Header variant="home" />

        <div className="relative mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="선수 이름 또는 응원팀 검색"
            className="w-full bg-navy border border-white/10 rounded-lg px-4 py-2.5 text-sm placeholder:text-gray-400"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setTab("ticket")}
            className={`flex-1 text-sm py-2.5 rounded-lg border font-bold transition ${
              tab === "ticket"
                ? "bg-floodlight/15 border-floodlight text-floodlight"
                : "border-white/10 text-gray-400"
            }`}
          >
            🎟️ 티켓
          </button>
          <button
            onClick={() => setTab("photocard")}
            className={`flex-1 text-sm py-2.5 rounded-lg border font-bold transition ${
              tab === "photocard"
                ? "bg-floodlight/15 border-floodlight text-floodlight"
                : "border-white/10 text-gray-400"
            }`}
          >
            🃏 포토카드
          </button>
        </div>

        {loading && (
  <div className="space-y-3">
    {[1, 2, 3].map((i) => (
      <div key={i} className="bg-navy border border-white/10 rounded-xl overflow-hidden animate-pulse">
        <div className="w-full h-48 bg-white/5" />
        <div className="p-4 space-y-2">
          <div className="h-4 bg-white/10 rounded w-2/3" />
          <div className="h-3 bg-white/10 rounded w-1/3" />
          <div className="h-3 bg-white/10 rounded w-1/2" />
        </div>
      </div>
    ))}
  </div>
)}
        {!loading && filtered.length === 0 && (
          <p className="text-sm text-gray-400">
            {search ? "검색 결과가 없어요." : "등록된 상품이 없어요."}
          </p>
        )}

        <div className="space-y-3">
          {filtered.map((item, i) => (
            <div key={item.id} className="bg-navy border border-white/10 rounded-xl overflow-hidden">
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt=""
                  onClick={() => setZoomImage(item.image_url)}
                  className="w-full h-48 object-cover cursor-pointer"
                />
              )}

              <div className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    {item.type === "ticket" ? (
                      <>
                        <div className="font-bold text-sm">{item.game_option}</div>
                        <div className="text-xs text-gray-400 mt-1">{item.seat_grade}</div>
                      </>
                    ) : (
                      <>
                        <div className="font-bold text-sm">{item.player_name}</div>
                        <div className="text-xs text-gray-400 mt-1">{item.card_grade}</div>
                      </>
                    )}
                    <div className="text-xs text-gray-400/80 mt-1">응원팀: {item.seller?.team}</div>
                  </div>

                  {item.status === "reserved" && (
                    <span className="text-xs bg-floodlight/15 text-floodlight px-2 py-1 rounded-full font-mono">
                      예약중
                    </span>
                  )}
                  {item.status === "completed" && (
                    <span className="text-xs bg-white/5 text-gray-400 px-2 py-1 rounded-full font-mono">
                      판매완료
                    </span>
                  )}
                  {(!item.status || item.status === "active") && (
                    <span className="text-xs bg-grass/20 text-green-400 px-2 py-1 rounded-full font-mono">
                      정가
                    </span>
                  )}
                </div>

                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="w-full mt-3 border border-white/15 text-sm rounded-lg py-2"
                >
                  {openIndex === i ? "닫기" : "구매 문의"}
                </button>

                {openIndex === i && (
                  <div className="mt-3 bg-navy-deep border border-white/10 rounded-lg p-3 text-sm">
                    <div className="text-xs text-gray-400 mb-1">판매자 스레드 아이디</div>
                    <div className="font-bold text-floodlight">{item.seller?.thread_id}</div>
                    <div className="text-xs text-gray-400/70 mt-2">
                      직접 연락해서 직거래 약속을 잡아주세요. 정가크보는 결제를 대행하지 않아요.
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 bg-black/90 flex items-center justify-center p-6 z-50 cursor-zoom-out"
        >
          <img src={zoomImage} alt="" className="max-w-full max-h-full rounded-lg" />
        </div>
      )}
    </main>
  );
}
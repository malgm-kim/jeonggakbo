import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "정가크보";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function getKoreanFont(text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@800&text=${encodeURIComponent(text)}`
  ).then((res) => res.text());

  const fontUrl = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!fontUrl) throw new Error("폰트를 찾을 수 없어요");

  return fetch(fontUrl).then((res) => res.arrayBuffer());
}

export default async function Image() {
  const text = "정가크보정가그이상은받지않는티켓포토카드마켓";
  const fontData = await getKoreanFont(text);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#071527",
          color: "#F5F3ED",
          fontFamily: "Noto Sans KR",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 24, height: 24, borderRadius: "50%", backgroundColor: "#F2A93B" }} />
          <div style={{ fontSize: 100, fontWeight: 800 }}>정가크보</div>
        </div>
        <div style={{ fontSize: 32, color: "#8B93A1", marginTop: 28 }}>
          정가 그 이상은 받지 않는 티켓·포토카드 마켓
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Noto Sans KR", data: fontData, style: "normal", weight: 800 }],
    }
  );
}
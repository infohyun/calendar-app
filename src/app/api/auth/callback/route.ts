import { NextRequest, NextResponse } from "next/server";
import { getTokenFromCode } from "@/lib/google-calendar";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (error) {
      return new NextResponse(
        `<!DOCTYPE html>
        <html><head><title>Auth Error</title>
        <style>body{font-family:sans-serif;max-width:600px;margin:60px auto;padding:20px;color:#333}
        h1{color:#dc2626}</style></head>
        <body><h1>인증 오류</h1><p>Google 인증이 거부되었습니다: ${error}</p>
        <a href="/api/auth/setup">다시 시도</a></body></html>`,
        { headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }

    if (!code) {
      return NextResponse.json(
        { error: "Authorization code not provided" },
        { status: 400 }
      );
    }

    const tokens = await getTokenFromCode(code);

    return new NextResponse(
      `<!DOCTYPE html>
      <html><head><title>Auth Success</title>
      <style>body{font-family:sans-serif;max-width:700px;margin:60px auto;padding:20px;color:#333}
      h1{color:#16a34a}code{background:#f1f5f9;padding:2px 6px;border-radius:4px;font-size:13px;
      word-break:break-all}.token-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;
      padding:16px;margin:16px 0;word-break:break-all;font-family:monospace;font-size:13px}
      .copy-btn{background:#2563eb;color:white;border:none;padding:8px 16px;border-radius:6px;
      cursor:pointer;font-size:14px;margin-top:8px}.copy-btn:hover{background:#1d4ed8}
      ol{line-height:2}</style></head>
      <body>
      <h1>Google Calendar 연동 완료!</h1>
      <p>아래 Refresh Token을 복사하여 환경 변수에 설정하세요.</p>

      <h3>Refresh Token:</h3>
      <div class="token-box" id="token">${tokens.refresh_token || "No refresh token received. Try revoking access and authenticating again."}</div>
      <button class="copy-btn" onclick="navigator.clipboard.writeText(document.getElementById('token').textContent);this.textContent='복사됨!'">
        토큰 복사
      </button>

      <h3>설정 방법:</h3>
      <ol>
        <li>Vercel 대시보드 또는 <code>.env.local</code> 파일에 추가:</li>
        <li><code>GOOGLE_REFRESH_TOKEN=${tokens.refresh_token || "YOUR_TOKEN"}</code></li>
        <li>앱을 재배포하거나 재시작하세요.</li>
        <li>완료 후 <a href="/">캘린더로 이동</a></li>
      </ol>
      </body></html>`,
      { headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Callback error";
    console.error("Auth callback error:", message);
    return new NextResponse(
      `<!DOCTYPE html>
      <html><head><title>Auth Error</title>
      <style>body{font-family:sans-serif;max-width:600px;margin:60px auto;padding:20px}
      h1{color:#dc2626}</style></head>
      <body><h1>인증 오류</h1><p>${message}</p>
      <a href="/api/auth/setup">다시 시도</a></body></html>`,
      { headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}

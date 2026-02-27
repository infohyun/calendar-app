import { NextResponse } from "next/server";
import { getAuthUrl } from "@/lib/google-calendar";

export async function GET() {
  try {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return new NextResponse(
        `<!DOCTYPE html>
        <html>
        <head><title>Google Calendar Setup</title>
        <style>body{font-family:sans-serif;max-width:600px;margin:60px auto;padding:20px;color:#333}
        h1{color:#2563eb}code{background:#f1f5f9;padding:2px 6px;border-radius:4px;font-size:14px}
        ol{line-height:2}a{color:#2563eb}</style></head>
        <body>
        <h1>Google Calendar Setup</h1>
        <p>환경 변수가 설정되지 않았습니다. 다음 단계를 따라주세요:</p>
        <ol>
          <li><a href="https://console.cloud.google.com/apis/credentials" target="_blank">Google Cloud Console</a>에서 프로젝트를 생성합니다.</li>
          <li>Google Calendar API를 활성화합니다.</li>
          <li>OAuth 2.0 클라이언트 ID를 생성합니다.</li>
          <li>리디렉트 URI에 <code>{APP_URL}/api/auth/callback</code>을 추가합니다.</li>
          <li><code>.env.local</code> 파일에 다음 값을 설정합니다:
            <br/><code>GOOGLE_CLIENT_ID=your_client_id</code>
            <br/><code>GOOGLE_CLIENT_SECRET=your_client_secret</code>
          </li>
          <li>앱을 재시작한 후 이 페이지를 다시 방문하세요.</li>
        </ol>
        </body></html>`,
        { headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }

    const authUrl = getAuthUrl();

    return new NextResponse(
      `<!DOCTYPE html>
      <html>
      <head><title>Google Calendar Setup</title>
      <style>body{font-family:sans-serif;max-width:600px;margin:60px auto;padding:20px;color:#333}
      h1{color:#2563eb}.btn{display:inline-block;background:#2563eb;color:white;padding:12px 24px;
      border-radius:8px;text-decoration:none;font-weight:600;margin-top:20px}
      .btn:hover{background:#1d4ed8}</style></head>
      <body>
      <h1>Google Calendar 연동</h1>
      <p>아래 버튼을 클릭하여 Google Calendar에 접근 권한을 부여하세요.</p>
      <p>인증 후 refresh token이 표시됩니다. 이 토큰을 <code>GOOGLE_REFRESH_TOKEN</code> 환경 변수에 설정하세요.</p>
      <a href="${authUrl}" class="btn">Google 계정으로 인증하기</a>
      </body></html>`,
      { headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Setup error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

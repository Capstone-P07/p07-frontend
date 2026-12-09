import axios, { AxiosError } from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api",
});

const TOKEN_KEY = "accessToken";

// 로그인 시 localStorage 에 저장된 JWT 를 모든 요청에 Bearer 로 실어 보낸다.
// BE 의 docs 변경(POST/PUT/DELETE/reindex) 및 /admin/* 엔드포인트는 JwtAuthGuard 로
// 보호되므로 토큰이 없으면 401 이 난다. 호출부가 Authorization 을 직접 지정한 경우는
// 그 값을 우선한다 (예: 로그인 직후 방금 받은 토큰으로 호출하는 경우).
api.interceptors.request.use((config) => {
  if (typeof window === "undefined") return config;
  const token = window.localStorage.getItem(TOKEN_KEY);
  if (token && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

// BE 의 글로벌 exception filter 가 내려보내는 error envelope 의 message 를
// AxiosError.message 에 끌어올린다. 결과: 컴포넌트가 단순히 error.message 만
// 읽어도 사용자 친화 메시지(예: "문서에서 색인 가능한 텍스트를 찾지 못했습니다.")
// 가 나오고, 디폴트의 "Request failed with status code 400" 노출이 사라진다.
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof AxiosError) {
      const data = error.response?.data as
        | { error?: { message?: string } }
        | undefined;
      const beMessage = data?.error?.message;
      if (typeof beMessage === "string" && beMessage.length > 0) {
        error.message = beMessage;
      }

      // 관리자 콘솔에서 토큰이 없거나 만료되어 401 이 나면 로그인으로 보낸다.
      // 사용자 화면(챗봇 등)은 비로그인 사용이 가능하므로 여기서 리다이렉트하지 않는다.
      if (
        error.response?.status === 401 &&
        typeof window !== "undefined" &&
        window.location.pathname.startsWith("/admin")
      ) {
        window.localStorage.removeItem(TOKEN_KEY);
        const redirect = encodeURIComponent(window.location.pathname);
        window.location.assign(`/login?redirect=${redirect}`);
      }
    }
    return Promise.reject(error);
  },
);

export default api;

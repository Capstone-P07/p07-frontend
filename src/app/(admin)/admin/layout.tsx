import AuthGuard from "@/components/AuthGuard";
import AdminSidebar from "@/components/layout/AdminSidebar";
import AdminTopNav from "@/components/layout/AdminTopNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    // BE 의 /admin/* 와 문서 변경 API 가 JWT 를 요구하므로 비로그인 접근은 로그인으로 보낸다.
    <AuthGuard>
      <div className="flex min-h-screen bg-gray-50 dark:bg-[#0f1122] transition-colors duration-200">
        <AdminSidebar />
        <div className="flex flex-1 flex-col min-w-0">
          <AdminTopNav />
          <main className="flex-1 p-8">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}

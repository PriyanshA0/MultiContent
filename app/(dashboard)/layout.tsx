import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import Sidebar from "@/components/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100">
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar />
        <div className="flex-1">
          <header className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">MultiContent</p>
              <h1 className="text-lg font-semibold">Creator workspace</h1>
            </div>
            <UserButton />
          </header>
          <main className="p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

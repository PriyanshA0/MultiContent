import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950/70 p-6">
        <h1 className="mb-2 text-center text-2xl font-semibold text-white">Create your MultiContent account</h1>
        <p className="mb-6 text-center text-sm text-zinc-400">Start publishing to multiple networks from one place.</p>
        <SignUp />
      </div>
    </main>
  );
}

import { auth } from "@clerk/nextjs/server";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";

export default async function Home() {
  const { userId } = await auth();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A0A0A] px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(37,99,235,0.25),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(124,58,237,0.20),transparent_35%)]" />
      <section className="relative z-10 w-full max-w-3xl rounded-3xl border border-zinc-800 bg-zinc-950/70 p-8 backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-[0.35em] text-blue-300">MultiContent</p>
          <div className="flex items-center gap-3">
            <Show when="signed-out">
              <SignInButton>
                <button className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-900">
                  Sign in
                </button>
              </SignInButton>
              <SignUpButton>
                <button className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500">
                  Sign up
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </div>
        </div>

        <h1 className="mt-8 text-4xl font-semibold text-white sm:text-5xl">Publish Once. Appear Everywhere.</h1>
        <p className="mt-4 max-w-xl text-zinc-300">
          Connect your social accounts, compose one post with an image, and push it across all channels in seconds.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          {userId ? (
            <Link href="/dashboard" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">
              Open dashboard
            </Link>
          ) : (
            <SignUpButton>
              <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">
                Create account
              </button>
            </SignUpButton>
          )}
        </div>
      </section>
    </main>
  );
}

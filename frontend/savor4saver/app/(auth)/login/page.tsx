"use client"

import loginBG from "../../../background/loginBG.png";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface LoginProps {
  onSuccess?: () => void;
  onGoToRegister?: () => void;
}

export default function LoginPage({ onSuccess, onGoToRegister }: LoginProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || data.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      if (data.user || data.username) {
        localStorage.setItem(
          "savorSaverUser",
          JSON.stringify(data.user || { username: data.username, email })
        );
      }

      if (onSuccess)
      {onSuccess();
      } else {
              router.push("/dashboard");
              router.refresh();
              }
    } catch {
      setError("Could not reach the server. Check that the backend is running.");
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen pb-4 items-center justify-center bg-cream text-ink">
      
      <section className="z-10 flex w-full max-w-xl flex-col items-center gap-4 px-6 text-center">
        <h1 className="font-display text-5xl text-olive sm:text-6xl">
          savor&amp;saver
        </h1>
         <div className="flex w-[430px] max-w-full flex-col items-center rounded-2xl bg-olive px-8 pb-16 pt-14">
          <h2 className="font-sans text-4xl font-bold text-cream">Login</h2>

          <form onSubmit={handleSubmit} className="mt-8 flex w-full flex-col items-center gap-4">
            <input
              type="email" name="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"
            />
            <input 
              type="password" name="password" placeholder="Password" value={password}  onChange={(e) => setPassword(e.target.value)} required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"
            />

            {error && (
                <p role="alert" className="w-full text-sm font-medium text-cream">
                    {error}
                </p>
           )}

            <button
              type="submit" name="login" disabled={loading}
              className="mt-3 w-44 rounded-xl bg-maroon py-3.5 text-lg font-bold text-cream transition hover:opacity-80"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <p className="mt-2 text-base text-cream">
              Don&apos;t have an account?{" "}
              <a
                href="/register"
                onClick={(e) => {
                  e.preventDefault();
                  if (onGoToRegister){
                    onGoToRegister();
                  }
                  else{
                      router.push("/register");
                      }
                }}
                className="underline transition hover:opacity-80"
              >
                Register
              </a>
            </p>
          </form>
        </div>
      </section>
      <Image
        src={loginBG}
        alt=""
        fill
        priority
        aria-hidden
        className="pointer-events-none"
      />
    </main>
  );
}
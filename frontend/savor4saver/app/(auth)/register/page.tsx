"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import right from "../../background/registerBG.png";
import left from "../../background/registerBG2.png";


const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export default function RegisterPage() {

  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if(password !== confirmPassword){
        setError("Passwords do not match.");
        return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || data.message || "Could not create account.");
        setLoading(false);
        return;
      }

      if (data.user || data.username) {
        localStorage.setItem(
          "savorSaverUser",
          JSON.stringify(data.user || { username: data.username || username.trim(), email: email.trim() })
        );
      }

      router.push("/login");
      router.refresh();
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
          <h2 className="font-sans text-4xl font-bold text-cream">Register</h2>
          <form onSubmit={handleSubmit} className="mt-8 flex w-full flex-col items-center gap-4">
            <input 
              type="text" name="username" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"/>
            <input 
              type="email" name="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"
            />
            <input 
              type="password" name="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"
            />

            {error && (
                <p role="alert" className="w-full text-sm font-medium text-cream">
                    {error}
                </p>
            )}

            <input 
              type="password" name="ConfirmPassword" placeholder="ConfirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"
            />

            <button
              type="submit"
              name="register"
              disabled={loading}
              className="mt-3 w-44 rounded-xl bg-maroon py-3.5 text-lg font-bold text-cream transition hover:opacity-80"
            >
              {loading ? "Registering..." : "Register"}
            </button>

            <p className="mt-2 text-base text-cream">
              Already have an account?{" "}
              <Link href="/login" className="underline transition hover:opacity-80">
                Login
              </Link>
            </p>
          </form>
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3">
          <Image
          src={left}
          alt=""
          fill
          priority
          aria-hidden
          className="object-contain object-left"
          />
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3">
          <Image
          src={right}
          alt=""
          fill
          priority
          aria-hidden
          className="object-contain object-left"
          />
        </div>
        
      </section>
    </main>
  );
}
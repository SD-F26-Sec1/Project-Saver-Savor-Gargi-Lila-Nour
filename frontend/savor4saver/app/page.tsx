import Link from "next/link";
import Image from "next/image"

import loginBG from "../background/homeDesign.png";


export default function Home() {
  return (
    <main className="relative text-sans flex min-h-screen items-center justify-center bg-cream text-ink">
      <Image
        src={loginBG}
        alt=""
        fill
        priority
        aria-hidden
        className="pointer-events-none"
      />


      {/* Already have an account */}
      <header className="absolute right-0 top-0 z-10 flex items-center gap-3 p-6">
        <p className="text-sm">already have an account?</p>
        <Link
          href="/login"
          className="rounded-xl bg-maroon px-6 py-2 font-semibold text-white transition hover:opacity-90"
        >
          Login
        </Link>
      </header>

      {/* Center content */}
      <section className="relative z-10 flex max-w-xl flex-col items-center gap-8 px-6 text-center">
        <h1 className="font-display text-5xl text-olive sm:text-6xl">
          savor&amp;saver
        </h1>
        <p className="text-balance text-lg leading-relaxed">
          This project began with the goal of preventing food waste and
          encouraging people to be more mindful of the food they buy and eat.
          By guiding users like you through recommended recipes and timely
          reminders about your perishable items, we hope to help you make the
          most of what you already have rather than buying more.
        </p>
        <Link
          href="/register"
          className="rounded-xl bg-maroon px-6 py-3 text-lg font-semibold text-white transition hover:opacity-90"
        >
          Register Now
        </Link>
      </section>
    </main>
  );
}
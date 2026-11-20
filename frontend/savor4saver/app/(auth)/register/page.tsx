import Link from "next/link";

export const metadata = {
  title: "Register Page",
};

export default function RegisterPage() {
  return (
    <main className="relative flex min-h-screen pb-4 items-center justify-center bg-cream text-ink">
      <section className="z-10 flex w-full max-w-xl flex-col items-center gap-4 px-6 text-center">
        <h1 className="font-display text-5xl text-olive sm:text-6xl">
          savor&amp;saver
        </h1>
         <div className="flex w-[430px] max-w-full flex-col items-center rounded-2xl bg-olive px-8 pb-16 pt-14">
          <h2 className="font-sans text-4xl font-bold text-cream">Register</h2>
          <form className="mt-8 flex w-full flex-col items-center gap-4">
            <input 
              type="text" name="name" placeholder="Name" required 
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"/>
            <input 
              type="email" name="email" placeholder="Email" required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"
            />
            <input 
              type="password" name="password" placeholder="Password" required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"
            />
            <input 
              type="password" name="ConfirmPassword" placeholder="ConfirmPassword" required
              className="w-full rounded-xl border-2 border-maroon bg-mist px-4 py-2.5 text-lg text-cream placeholder:text-cream focus:outline-none focus:ring-2 focus:ring-maroon/50"
            />

            <button
              type="submit"
              name="register"
              className="mt-3 w-44 rounded-xl bg-maroon py-3.5 text-lg font-bold text-cream transition hover:opacity-80"
            >
              Register
            </button>

            <p className="mt-2 text-base text-cream">
              Already have an account?{" "}
              <Link href="/login" className="underline transition hover:opacity-80">
                Login
              </Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
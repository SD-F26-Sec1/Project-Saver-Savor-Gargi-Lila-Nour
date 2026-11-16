import Link from "next/link";

export const metadata = {
  title: "Login Page",
};

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-cream text-ink">
      <section className="absolute z-10 flex max-w-xl flex-col items-center gap-8 px-6 text-center">
        <h1 className="font-display text-5xl text-olive sm:text-6xl">
          savor&amp;saver
        </h1>
        <div className="w-95 h-135 bg-olive rounded-xl">
          <h2 className="font-sans font-bold text-5xl text-cream sm:text-2xl">
            Login
          </h2>
          <div className="container">
            <div className="form-box" id="login-form">
              <form>
                <input type="email" name="email" placeholder="Email" required />
                <br/>
                <input type="password" name="password" placeholder="Password" required />
                <br/>
                <button type="submit" name="login">Login</button>
                <p>
                  Don&apos;t have an account? <Link href="/register">Register</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
        
      </section>

      
    </main>
  );
}
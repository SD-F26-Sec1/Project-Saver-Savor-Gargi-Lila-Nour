import Link from "next/link";
import "./style.css";

export const metadata = {
  title: "Login Page",
};

export default function LoginPage() {
  return (
    <div className="container">
      <div className="form-box" id="login-form">
        <form>
          <h1>savor&amp;saver</h1>
          <h2>Login</h2>
          <input type="email" name="email" placeholder="Email" required />
          <br />
          <input type="password" name="password" placeholder="Password" required />
          <br />
          <button type="submit" name="login">Login</button>
          <p>
            Don&apos;t have an account? <Link href="/register">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
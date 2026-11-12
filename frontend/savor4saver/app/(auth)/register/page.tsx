import Link from "next/link";
import "./style.css";

export const metadata = {
  title: "Register Page",
};

export default function RegisterPage() {
  return (
    <div className="container">
      <div className="form-box" id="register-form">
        <form>
          <h1>savor&amp;saver</h1>
          <h2>Register Now</h2>
          <input type="name" name="name" placeholder="Name" required />
          <br />
          <input type="email" name="email" placeholder="Email" required />
          <br />
          <input type="password" name="password" placeholder="Password" required />
          <br />
          <input type="Confirm Password" name="ConfirmPassword" placeholder="ConfirmPassword" required />
          <br />
          <button type="submit" name="createAccount">Create Account</button>
          <p>
            Already have an account? <Link href="/login">Login</Link>
            </p>  
        </form>
      </div>
    </div>
  );
}
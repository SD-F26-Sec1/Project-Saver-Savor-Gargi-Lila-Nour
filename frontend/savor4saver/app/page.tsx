import Link from "next/link";

export default function Home() {
  return (
    <div className="container">
      <div className="form-box" id="login-form">
        <form action="">
          <h1>savor&saver</h1>
          <h4>Already have an account?</h4>
          <Link href="/login" className="login-button">
            Login
          </Link>
          <p>This project began with the goal of preventing food waste<br/>
          and encouraging people to be more mindful of the food they<br/>
          buy and eat. By guiding users like you through recommended<br/>
          recipes and timely reminders about your perishable items,<br/>
          we hope to help you make the most of what you already have<br/>
          rather than buying more.</p>
          <Link href="register.html" className="register_button">
            Register Now
          </Link>
        </form>
      </div>
    </div>
  )
}
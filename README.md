# Project Description

savor&saver is a web-based application that turns the ingredients you already have into personalized recipes. Users can enter a desired ingredient and refine results with customizable filters, such as dietary needs, allergies, or cuisine. savor&saver also includes pantry management where users log what's in their pantry and fridge, and tracks estimated expiration dates to reduce food waste.

# Installation Instructions (Running the app on localhost)

This project requires various resources in different areas. Software development requires, React, Node.js, a text editor and Git. For the information about recipes, the program requires an API from Spoonacular, which allows for 50 API points per day, approximately 50 calls per day. For a group development, the next tier may be necessary. The next tier offers 1,500 API points a day and services 5 requests per second, which may be more realistic for group development. This tier is $29 per month and can be split across group members for 4 weeks of use if necessary.


# Build Instructions for Backend & Search API Setup

**Note: Temporary ReadMe taken from Gargi Branch

1. Ensure `foodkeeper_products.csv` is in the root directory.
2. Install dependencies:
   ```bash
   npm install express sqlite3 csv-parser bcrypt cors @libsql/client dotenv
   ```

3. Create a `.env` file in the project root (copy `.env.example`):
   ```
   EMAIL_USER=saversavor.app@gmail.com
   EMAIL_PASS=your-16-char-gmail-app-password
   ```
   `EMAIL_PASS` is a Gmail Password.

4. Create `frontend/savor4saver/.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:4000
   NEXT_PUBLIC_DB_API_URL=http://localhost:4000
   NEXT_PUBLIC_SPOONACULAR_KEY=spoonacular-api-key
   ```

5. Create `.env.local` in project root:
   ```
   TURSO_DATABASE_URL=libsql://your-database-name.turso.io
   TURSO_AUTH_TOKEN=your_turso_auth_token
   ```
   
**Running the Application: Open 2 terminal tabs

Terminal 1 (Backend API & SQLite):

Run from project root:

    $env:PORT="4000"; node server.js

Terminal 2 (Next.js Frontend):

Run from ./frontend/savor4saver:

    cd ./frontend/savor4saver
    npm run dev -- -p 3001

**Spoilage email notifications:** in another terminal, run `node notifications/notifs.js` from the project root (requires `.env` including both `EMAIL_USER` and `EMAIL_PASS`).

## Navigating Website (Run Instructions -> How users can use the product)

**Note: this is still under progress and following designs based on Figma

Icons that are used inside of the website are explained and defined within the docs folder of this repository. Other miscellaneous resources are also listed inside of docs folder.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

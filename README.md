# Project Description

savor&saver is a web-based application that turns the ingredients you already have into personalized recipes. Users can enter a desired ingredient and refine results with customizable filters, such as dietary needs, allergies, or cuisine. savor&saver also includes pantry management where users log what's in their pantry and fridge, and tracks estimated expiration dates to reduce food waste.

# Installation Instructions (Running the app on localhost)

This project requires various resources in different areas. Software development requires, React, Node.js, a text editor and Git. For the information about recipes, the program requires an API from Spoonacular, which allows for 50 API points per day, approximately 50 calls per day. For a group development, the next tier may be necessary. The next tier offers 1,500 API points a day and services 5 requests per second, which may be more realistic for group development. This tier is $29 per month and can be split across group members for 4 weeks of use if necessary.

# Build Instructions for Website Portion

## Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

# Build Instructions for Backend & Search API Setup

**Note: Temporary ReadMe taken from Gargi Branch

1. Ensure `foodkeeper_products.csv` is in the root directory.
2. Install dependencies:
   ```bash
   npm install express sqlite3 csv-parser bcrypt cors

3. Start the server:
    node database.js
4. Test the product search:
    http://localhost:3000/api/products/search?query=milk

To run the pantry shelf life backend test:

1. Start the server:
    node database.js
2. Using second terminal add a dummy test item (POST):
   Invoke-RestMethod -Uri "http://localhost:3000/api/users/demo/pantry" `
  -Method Post `
   -ContentType "application/json" `
   -Body '{"name":"cilantro","addedOn":"2026-11-15","storage":"pantry"}'

    Make sure that date is in YYYY-MM-DD format
3. Verify the dummy test item and its shelf life (GET):
   Invoke-RestMethod -Uri "http://localhost:3000/api/users/demo/pantry" | ConvertTo-Json -Depth 5

OR Open http://localhost:3000/api/users/demo/pantry in your browser to inspect daysElapsed, shelfLife, and status

To run pantry/page.tsx

3 terminal tabs
1st tab: $env:PORT="4001"; node database/database.js
2nd tab: $env:PORT="4000"; node server.js
3rd tab: npm run dev -- -p 3001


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

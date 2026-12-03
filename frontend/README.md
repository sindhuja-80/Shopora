# Shopora

Shopora is a React storefront backed by the Spring Boot service in
[`backend`](backend).

## Local development

Requirements: Node.js/npm, Java 17, Maven (or the included Maven wrapper), and a
local MySQL database named `shopora`.

1. Copy `.env.example` to `.env`. The frontend runs on port `3001` by default
   to avoid conflicts with other local services. Set `REACT_APP_API_BASE_URL`
   to the backend URL (default `http://localhost:8080`).
2. In IntelliJ, open the Maven project in `backend` and configure these
   environment variables in its run configuration:
   - `DATABASE_URL` (defaults to `jdbc:mysql://localhost:3306/shopora`)
   - `DATABASE_USERNAME` (defaults to `root`)
   - `DATABASE_PASSWORD`
   - `MAIL_USERNAME` and `MAIL_PASSWORD` to enable email OTP sign-in
   - `APP_ADMIN_EMAILS` as a comma-separated allowlist of existing account
     emails authorized for administrator OTP sign-in
   - `GEMINI_API_KEY` and `GEMINI_MODEL` to enable the Shopora AI assistant.
     Set these only in the backend run environment. For example:
     `GEMINI_API_KEY=<your Gemini API key>` and
     `GEMINI_MODEL=gemini-3.8-flash` (or another model available to your API key).
   - `STRIPE_SECRET_KEY` to enable Stripe card checkout; configure this only
     in the backend run environment. Stripe payment is verified server-side
     from the Checkout Session before an order is marked paid.
   - `RAZORPAY_API_KEY` and `RAZORPAY_API_SECRET` to enable Razorpay checkout
   - Optionally set `APP_CORS_ALLOWED_ORIGINS` and `APP_FRONTEND_URL` when using
     a non-default frontend origin.
3. Start `EcommerceMultiverseApplication` in IntelliJ, then run `npm install`
   and `npm start` from the repository root.

The configured mail server is Gmail SMTP. `MAIL_USERNAME` must be the sending
Gmail address and `MAIL_PASSWORD` must be a Google App Password (not the Gmail
account password); Google requires 2-Step Verification to create an App
Password. Enter the App Password without its display spaces, then restart the
backend after changing either environment variable.

Administrator access is limited to existing accounts whose email is listed in
`APP_ADMIN_EMAILS`. Configure this variable only in the backend run environment;
the account must still complete email OTP verification.

The backend defaults to allowing `http://localhost:3000` and `http://localhost:3001`.
Configure secrets only in environment variables; rotate any database, mail,
Razorpay, or Stripe credentials that were previously stored in the backend
properties file.

Product browsing, product search, saved customer addresses, and seller product
management use the live backend API. Product listing responses are paginated,
expose seller-safe data, and only
include public HTTPS image URLs. Customer sign-in uses an emailed one-time code;
the cart and checkout require a signed-in customer. Payment is handed off to
Stripe, Razorpay, or cash on delivery. Stripe and Razorpay require their
respective backend credentials; payment provider secrets must never be placed
in frontend `.env` variables.

Customers can apply active coupons from the cart. Administrators can create
products with uploaded photos for an active seller, manage coupons, and update
homepage imagery from the admin dashboard. Eligible Stripe orders can be
cancelled with a full Stripe refund before shipment.

The floating AI assistant sends messages to the Spring Boot backend, which
grounds product answers in public catalog data and forwards the conversation to
the Gemini API using Google's official Java SDK. The Gemini API key is used only
by the backend and must never be placed in frontend settings or any
`REACT_APP_*` variable. Chat history is held in browser memory only and is not
saved by Shopora. Requests are limited to 10 per minute per signed-in account
or anonymous IP address. Never enter OTPs, payment information, or other
sensitive personal data into chat.

Set backend environment variables in the backend process environment before
starting Spring Boot. In IntelliJ, add them to the Spring Boot run
configuration's environment variables. Or set them in PowerShell and start the
backend from that same shell:

```powershell
Set-Location 'backend'
$env:GEMINI_API_KEY = "<your Gemini API key>"
$env:GEMINI_MODEL = "gemini-3.8-flash"
$env:GEMINI_TIMEOUT_MS = "60000"
.\mvnw.cmd spring-boot:run
```

Gemini requests time out after 60 seconds by default. Override this with
`GEMINI_TIMEOUT_MS` if needed. The frontend waits up to 75 seconds for the
assistant response.

The backend's `application.properties` reads these variables directly; the
frontend `.env` should contain only frontend configuration such as
`REACT_APP_API_BASE_URL`. Database, mail, Stripe, and Razorpay credentials are
also read from backend environment variables and must not be stored in source
files. Credentials previously embedded in backend properties should be rotated.

### Optional local demo products

The demo importer is never run automatically. To add one sample product from
each `jeans`, `sofa`, `tshirt`, and `tv` archive folder, start the frontend and
backend, register and verify a seller account, sign in, and run this in
PowerShell from the project root. Products are added only to that seller; the
importer does not create an account or change the database until explicitly run:

```powershell
$env:SHOPORA_SELLER_TOKEN = "<seller access token>"
node scripts/import-demo-products.mjs
```

By default, the importer reads `~/Downloads/archive/ecommerce products` and
uploads sample images using the same unsigned Cloudinary preset as seller
product creation. Set `SHOPORA_ARCHIVE_PRODUCTS` to use another archive folder,
or `CLOUDINARY_CLOUD_NAME` and `CLOUDINARY_UPLOAD_PRESET` to override the
existing image-upload configuration. It skips products with matching titles
for the signed-in seller.

The seller product list also offers a confirmation step to remove that seller's
products that have no usable photos.

Admins can review products without a valid public photo from
`/admin/products-without-photos`. Each deletion is protected by admin
authorization and requires its own confirmation; products with valid HTTPS
photos cannot be removed through this cleanup action.

## Configuration

Set `REACT_APP_API_BASE_URL` before starting or building the frontend. CRA
embeds `REACT_APP_*` variables into the generated static files, so production
builds must use the deployed backend URL.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3001](http://localhost:3001) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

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

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

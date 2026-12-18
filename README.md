# BundesShop AI — Separate Files Edition

## Project structure

```text
BundesShop_AI/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── tailwind-config.js
│   └── app.js
└── README.md
```

## Run the website

1. Extract the ZIP file.
2. Keep the folder structure unchanged.
3. Open `index.html` in a modern browser.
4. Internet access is required for the CDN libraries, Google Fonts, exchange-rate lookup, and Gemini API.

For the most reliable local development experience, serve the folder with a local web server (for example, VS Code Live Server).

## Run the Streamlit version

The mobile-friendly Streamlit prototype is `streamlit_app.py`. It uses Google OpenID Connect sign-in; it does not keep or process customer passwords.

```powershell
python -m pip install -r requirements.txt
python -m streamlit run streamlit_app.py
```

Before first launch, configure Google sign-in:

1. Create a Google OAuth web client and add the redirect URL `http://localhost:8501/oauth2callback` for local use.
2. Copy `.streamlit/secrets.toml.example` to `.streamlit/secrets.toml` and replace the placeholders with your OAuth client ID, client secret, a long random cookie secret, and the Google email allowed to use Store admin.
3. For a hosted app, replace the redirect URL with the hosted app's exact `/oauth2callback` URL in both Google and the secrets file.

Never share or commit `.streamlit/secrets.toml`. The example file is safe to copy and edit locally.

The catalog, cart, customer checkout form, order list, and Google Pay/UPI handoff are included. Customer name, signed-in email, phone, and delivery address are collected for order fulfillment. The Streamlit prototype keeps order and product data in `store_data.json` beside the app. Keep a backup of this file; do not put real customer information in a public deployment without a secured database and access controls. Store admin is shown only to the Google email configured as `admin_email`.

## Store checkout (current demo)

- Customers can add products to a cart, enter delivery details, and create an order.
- Checkout opens a Google Pay/UPI payment request to `8512031889@fam` for the INR total and includes an order reference.
- Orders appear in **Admin Panel → Orders** and are saved in the current browser's local storage. Use **Export Data (JSON)** to back them up.
- Check the incoming payment in your UPI/bank app before shipping. The website does not receive payment callbacks, verify transfers, email receipts, or sync orders between devices.

## Before taking real customer orders

This project is a browser-only demo, not a production commerce backend. Browser storage is editable by visitors and does not protect customer addresses, inventory, admin actions, or payment status. The UPI app link is a manual payment handoff, not real-time payment processing. To accept real orders safely, deploy a server with a database, authenticated admin, server-side inventory/pricing and order creation, plus an approved UPI payment gateway that verifies signed payment webhooks before marking an order paid. Do not treat a customer screenshot or a browser-side "paid" flag as proof of payment.

## Gemini API setup

1. Open the website and go to **More → Gemini AI Settings** in the footer, or open the Admin Panel and select its AI settings tab.
2. Create a Gemini API key in Google AI Studio: https://aistudio.google.com/app/apikey
3. Select Google Gemini, paste your key, choose the model (default: `gemini-2.5-flash`), and save.
4. Use **Test Connection** to verify the key, then use the AI product-description feature.

The Gemini request logic is included in `js/app.js`. The key is entered in the website's AI settings and stored in this browser's `localStorage`; it is not hardcoded into the JavaScript source.

## Important security note

This is a browser-only demo. A key stored in `localStorage` and sent from browser JavaScript can be viewed by the person using the browser and should not be used in a public production deployment. For production, move Gemini calls to a backend service and keep the API key in a server-side environment variable.

## External libraries

The HTML continues to load Tailwind CSS, Three.js, Font Awesome, and Google Fonts from their respective CDNs. The currency display uses the existing exchange-rate API integration.

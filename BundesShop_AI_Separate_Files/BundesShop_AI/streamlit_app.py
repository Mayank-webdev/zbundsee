from __future__ import annotations

import json
import re
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import quote

import streamlit as st
from streamlit.errors import StreamlitSecretNotFoundError


st.set_page_config(page_title="BundesShop AI", page_icon="🛍️", layout="centered")

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "store_data.json"
UPI_ID = "8512031889@fam"
INR_PER_USD_REFERENCE = 92.3659

SEED = {
    "categories": ["Electronics", "Apparel", "Home & Living", "Accessories"],
    "products": [
        {"id": "prod-1", "name": "BundesSound Wireless Headphones", "category": "Electronics", "price": 179.99, "stock": 18, "image": "https://placehold.co/600x400/4f46e5/ffffff?text=Headphones", "description": "Active noise-canceling headphones with 40-hour battery life and spatial audio."},
        {"id": "prod-2", "name": "ChronoFit Smart Watch Pro", "category": "Electronics", "price": 229.00, "stock": 12, "image": "https://placehold.co/600x400/0f172a/ffffff?text=Smart+Watch", "description": "AMOLED display, heart-rate tracking, GPS, and long battery life."},
        {"id": "prod-3", "name": "Essential Merino Hoodie", "category": "Apparel", "price": 89.50, "stock": 30, "image": "https://placehold.co/600x400/334155/ffffff?text=Merino+Hoodie", "description": "A comfortable merino blend for everyday layering."},
        {"id": "prod-4", "name": "Minimalist Ceramic Desk Lamp", "category": "Home & Living", "price": 64.00, "stock": 9, "image": "https://placehold.co/600x400/059669/ffffff?text=Desk+Lamp", "description": "Warm, dimmable LED light in a matte ceramic finish."},
        {"id": "prod-5", "name": "Aero Ceramic Travel Mug", "category": "Home & Living", "price": 32.00, "stock": 42, "image": "https://placehold.co/600x400/7c3aed/ffffff?text=Travel+Mug", "description": "Double-wall insulated mug with a ceramic interior."},
        {"id": "prod-6", "name": "Urban Tech Sling Bag", "category": "Accessories", "price": 54.99, "stock": 15, "image": "https://placehold.co/600x400/2563eb/ffffff?text=Sling+Bag", "description": "Water-resistant sling bag with padded gadget storage."},
    ],
    "orders": [],
    "policies": {"shipping": "", "returns": ""},
}


def load_store() -> dict:
    if not DATA_FILE.exists():
        return json.loads(json.dumps(SEED))
    try:
        data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        merged = {**SEED, **data}
        merged["policies"] = {**SEED["policies"], **data.get("policies", {})}
        return merged
    except (OSError, json.JSONDecodeError):
        return json.loads(json.dumps(SEED))


def save_store() -> None:
    temp_file = DATA_FILE.with_suffix(".tmp")
    temp_file.write_text(json.dumps(st.session_state.store, indent=2), encoding="utf-8")
    temp_file.replace(DATA_FILE)


def money_usd(value: float) -> str:
    return f"${value:,.2f}"


if "store" not in st.session_state:
    st.session_state.store = load_store()
if "cart" not in st.session_state:
    st.session_state.cart = {}
if "last_order_id" not in st.session_state:
    st.session_state.last_order_id = None


st.title("🛍️ BundesShop AI")
st.caption("Discover more. Shop smarter.")
st.markdown("""<style>
* { font-family: Arial, sans-serif !important; font-style: italic !important; font-weight: 700 !important; }
</style>""", unsafe_allow_html=True)
try:
    app_secrets = st.secrets
except StreamlitSecretNotFoundError:
    app_secrets = {}
auth_configured = bool(app_secrets.get("auth", {}).get("google", {}).get("client_id"))
if not st.user.is_logged_in:
    st.subheader("Sign in to continue")
    st.write("Sign in with Google to place an order and access your account.")
    if auth_configured:
        if st.button("Continue with Google", type="primary", width="stretch"):
            st.login("google")
    else:
        st.warning("Google sign-in is not configured. Copy `.streamlit/secrets.toml.example` to `.streamlit/secrets.toml`, add your Google OAuth values, then restart the app.")
    st.stop()

user_email = str(st.user.get("email", "")).strip().casefold()
admin_email = str(app_secrets.get("store", {}).get("admin_email", "")).strip().casefold()
is_admin = bool(admin_email and user_email == admin_email)
with st.container(horizontal=True, vertical_alignment="center"):
    st.caption(f"Signed in as {st.user.get('name', user_email)}")
    if st.button("Sign out", width="content"):
        st.logout()

def reserved_quantity(product_id: str) -> int:
    now = datetime.now(timezone.utc)
    reserved = 0
    for existing in st.session_state.store["orders"]:
        if existing.get("payment_status") != "Pending verification":
            continue
        try:
            created = datetime.fromisoformat(existing["created_at"])
            if created.tzinfo is None:
                created = created.replace(tzinfo=timezone.utc)
            if now - created > timedelta(minutes=20):
                continue
        except (KeyError, ValueError):
            continue
        reserved += sum(int(item["quantity"]) for item in existing.get("items", []) if item.get("product_id") == product_id)
    return reserved

tabs = ["Shop", "Cart"] + (["Store admin"] if is_admin else [])
tab_views = st.tabs(tabs)
store_tab, cart_tab = tab_views[:2]
admin_tab = tab_views[2] if is_admin else None

with store_tab:
    search = st.text_input("Search products", placeholder="Search products or categories", key="product_search")
    categories = ["All"] + sorted(set(st.session_state.store["categories"]))
    chosen_category = st.selectbox("Category", categories)
    products = st.session_state.store["products"]
    filtered = [p for p in products if (chosen_category == "All" or p["category"] == chosen_category) and search.casefold() in f"{p['name']} {p['category']} {p['description']}".casefold()]
    if not filtered:
        st.info("No products match your search.")
    for product in filtered:
        with st.container(border=True):
            if product.get("image"):
                st.image(product["image"], alt=product["name"])
            st.subheader(product["name"])
            st.caption(product["category"])
            st.write(product["description"])
            available = max(0, int(product["stock"]) - reserved_quantity(product["id"]))
            st.markdown(f"**{money_usd(float(product['price']))}** · {available} available")
            quantity = int(st.session_state.cart.get(product["id"], 0))
            left, right = st.columns([1, 1])
            with left:
                if st.button("Add to cart", key=f"add_{product['id']}", disabled=available < 1, width="stretch"):
                    if quantity < available:
                        st.session_state.cart[product["id"]] = quantity + 1
                        st.toast("Added to cart")
                        st.rerun()
                    else:
                        st.warning("You have reached the available stock.")
            with right:
                if quantity:
                    st.caption(f"In your cart: {quantity}")

with cart_tab:
    st.header("Your cart")
    product_by_id = {p["id"]: p for p in st.session_state.store["products"]}
    cart_items = [(product_by_id[pid], qty) for pid, qty in st.session_state.cart.items() if pid in product_by_id and qty > 0]
    total_usd = sum(float(p["price"]) * qty for p, qty in cart_items)
    if not cart_items:
        st.info("Your cart is empty. Add products from the Shop tab.")
    else:
        for product, qty in cart_items:
            with st.container(border=True):
                st.markdown(f"**{product['name']}**  ·  {money_usd(float(product['price']))} each")
                qty_col, remove_col = st.columns(2)
                with qty_col:
                    available = max(0, int(product["stock"]) - reserved_quantity(product["id"]))
                    new_qty = st.number_input("Quantity", min_value=1, max_value=max(1, available), value=min(qty, max(1, available)), key=f"qty_{product['id']}", disabled=available < 1)
                    st.session_state.cart[product["id"]] = int(new_qty)
                with remove_col:
                    if st.button("Remove", key=f"remove_{product['id']}"):
                        st.session_state.cart.pop(product["id"], None)
                        st.rerun()
        total_usd = sum(float(p["price"]) * st.session_state.cart.get(p["id"], 0) for p, _ in cart_items)
        amount_inr = round(total_usd * INR_PER_USD_REFERENCE, 2)
        st.subheader(f"Subtotal: {money_usd(total_usd)}")
        st.caption(f"UPI amount: ₹{amount_inr:,.2f} INR using the demo reference rate ({INR_PER_USD_REFERENCE} INR/USD). Set fixed INR prices or use a live server-side rate before selling.")
        st.divider()
        st.subheader("Delivery details")
        policies = st.session_state.store.get("policies", {})
        policy_ready = bool(policies.get("shipping", "").strip() and policies.get("returns", "").strip())
        with st.expander("Shipping, returns, and privacy information"):
            st.write("**Shipping and delivery**")
            st.write(policies.get("shipping") or "The store owner has not published a shipping policy yet.")
            st.write("**Returns and refunds**")
            st.write(policies.get("returns") or "The store owner has not published a returns/refunds policy yet.")
            st.write("**Personal data**")
            st.write("Your name, email, phone, and delivery address are stored in the store's local JSON file on the server for order fulfillment. Only the configured Store admin should access it. This prototype does not provide account deletion or a customer privacy portal.")
        if not policy_ready:
            st.warning("Checkout is paused until the store admin publishes shipping and returns/refund information.")
        with st.form("checkout_form"):
            customer_name = st.text_input("Full name", value=str(st.user.get("name", "")))
            customer_email = st.text_input("Email", value=user_email, placeholder="you@example.com")
            customer_phone = st.text_input("Phone")
            customer_address = st.text_area("Delivery address")
            terms_ok = st.checkbox("I confirm my delivery details and agree to the shipping, returns/refunds, and personal data information shown above. I understand UPI payment is pending until the seller verifies it.")
            place_order = st.form_submit_button("Create order", type="primary", width="stretch", disabled=not policy_ready)
        if place_order:
            if not all([customer_name.strip(), customer_email.strip(), customer_phone.strip(), customer_address.strip()]) or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", customer_email.strip()):
                st.error("Enter your name, a valid email, phone, and delivery address to continue.")
            elif not terms_ok:
                st.error("Please confirm the order and payment terms before continuing.")
            else:
                bad_stock = [p["name"] for p, qty in cart_items if qty > max(0, int(p["stock"]) - reserved_quantity(p["id"]))]
                if bad_stock:
                    st.error("Not enough stock for: " + ", ".join(bad_stock))
                else:
                    order_id = "BS-" + uuid.uuid4().hex[:8].upper()
                    items = [{"product_id": p["id"], "name": p["name"], "unit_price_usd": float(p["price"]), "quantity": int(st.session_state.cart[p["id"]])} for p, _ in cart_items]
                    order = {"id": order_id, "created_at": datetime.now(timezone.utc).isoformat(), "customer": {"name": customer_name.strip(), "email": customer_email.strip(), "phone": customer_phone.strip(), "address": customer_address.strip()}, "terms_accepted": True, "items": items, "total_usd": total_usd, "amount_inr": amount_inr, "payment_method": "UPI", "payment_status": "Pending verification", "order_status": "Awaiting payment"}
                    st.session_state.store["orders"].insert(0, order)
                    st.session_state.last_order_id = order_id
                    st.session_state.cart = {}
                    save_store()
                    st.rerun()
        if st.session_state.last_order_id:
            order = next((o for o in st.session_state.store["orders"] if o["id"] == st.session_state.last_order_id), None)
            if order:
                st.success(f"Order {order['id']} created and awaiting payment.")
                st.markdown(f"**Payee:** `{UPI_ID}`  ·  **Amount:** ₹{order['amount_inr']:,.2f} INR")
                upi_link = f"upi://pay?pa={quote(UPI_ID)}&pn={quote('BundesShop AI')}&am={order['amount_inr']:.2f}&cu=INR&tn={quote('BundesShop ' + order['id'])}"
                st.link_button("Pay with Google Pay / UPI", upi_link, type="primary", width="stretch")
                st.warning("The UPI link only opens a payment request. This app cannot verify the transfer automatically. Confirm the payment in your bank/UPI account before shipping; do not rely on screenshots.")

if admin_tab is not None:
  with admin_tab:
    st.header("Store admin")
    st.caption(f"Admin access granted to {user_email} through Google sign-in.")
    st.subheader("Orders")
    if st.session_state.store["orders"]:
        for order in st.session_state.store["orders"]:
            with st.container(border=True):
                st.markdown(f"**{order['id']}** · {order['order_status']} · {order['payment_status']}")
                st.write(f"{order['customer']['name']} · {order['customer']['email']} · {order['customer']['phone']}")
                st.write(order["customer"]["address"])
                st.write("; ".join(f"{i['name']} × {i['quantity']}" for i in order["items"]))
                st.markdown(f"**₹{order['amount_inr']:,.2f} INR** · {order['created_at']}")
    else:
        st.info("No orders yet.")
    st.subheader("Products")
    for product in st.session_state.store["products"]:
        st.write(f"{product['name']} · {money_usd(float(product['price']))} · stock {product['stock']}")
    with st.expander("Add a product"):
        with st.form("add_product_form"):
            name = st.text_input("Product name")
            category = st.text_input("Category")
            price = st.number_input("Price (USD)", min_value=0.01, value=10.00, step=1.00)
            stock = st.number_input("Stock", min_value=0, value=1, step=1)
            description = st.text_area("Description")
            image = st.text_input("Image URL (optional)")
            add_product = st.form_submit_button("Save product")
        if add_product:
            if not name.strip() or not category.strip():
                st.error("Product name and category are required.")
            else:
                st.session_state.store["products"].append({"id": "p-" + uuid.uuid4().hex[:10], "name": name.strip(), "category": category.strip(), "price": float(price), "stock": int(stock), "description": description.strip(), "image": image.strip()})
                if category.strip() not in st.session_state.store["categories"]:
                    st.session_state.store["categories"].append(category.strip())
                save_store()
                st.success("Product saved.")
                st.rerun()
    st.subheader("Customer policies")
    st.caption("Publish your real fulfillment and refund terms before accepting orders. These details are shown at checkout.")
    with st.form("store_policy_form"):
        shipping_policy = st.text_area("Shipping and delivery policy", value=st.session_state.store["policies"].get("shipping", ""), max_chars=3000, placeholder="Delivery areas, estimated dispatch/delivery times, shipping charges, and how customers can contact you.")
        returns_policy = st.text_area("Returns and refunds policy", value=st.session_state.store["policies"].get("returns", ""), max_chars=3000, placeholder="Eligible items, return window, item condition, refund method and timing, and support contact.")
        save_policies = st.form_submit_button("Save customer policies")
    if save_policies:
        st.session_state.store["policies"] = {"shipping": shipping_policy.strip(), "returns": returns_policy.strip()}
        save_store()
        st.success("Customer policies saved and will appear in checkout.")
        st.rerun()

st.caption("Prototype storefront · orders and products are stored in a local JSON file on the server.")

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { createDonation, createPaypalOrder, capturePaypalOrder, createStripeIntent, confirmStripeIntent, fetchPaymentConfig } from "../services/donationService.js";
import { fetchNearbyOrganisations } from "../services/organisationService.js";

function StripeCheckoutForm({ campaignId, amount, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handlePay = async () => {
    if (!stripe || !elements || processing) return;
    if (!amount) { toast.error("Choose or enter an amount"); return; }
    setProcessing(true);
    try {
      const clientSecret = await createStripeIntent({ campaignId, amount });
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: elements.getElement(CardElement) },
      });
      if (error) { toast.error(error.message || "Card payment failed"); return; }
      if (paymentIntent.status !== "succeeded") { toast.error("Payment was not completed"); return; }
      const donation = await confirmStripeIntent(paymentIntent.id);
      onSuccess(donation);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div style={{ border: "1px solid #D8E0E7", borderRadius: 10, padding: "12px 13px", marginBottom: 14, background: "#fff" }}>
        <CardElement options={{ style: { base: { fontSize: "14px", color: "#1F2937", "::placeholder": { color: "#6B7785" } } } }} />
      </div>
      <button
        type="button"
        onClick={handlePay}
        disabled={processing || !stripe}
        style={{ width: "100%", border: "none", background: "#146C94", color: "#fff", borderRadius: 12, padding: 15, font: "600 15.5px 'Hanken Grotesk'", cursor: processing ? "default" : "pointer", opacity: processing ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
      >
        <span className={`ms ${processing ? "animate-spin" : ""}`} style={{ fontSize: 20 }}>{processing ? "progress_activity" : "credit_card"}</span>
        {processing ? "Processing…" : `Pay Rs ${amount.toLocaleString()} with card`}
      </button>
    </div>
  );
}

const PRESETS  = [2500, 5000, 10000, 25000];
const METHODS  = [
  { id: "stripe",       label: "Stripe",               icon: "credit_card" },
  { id: "paypal",       label: "PayPal",               icon: "account_balance_wallet" },
  { id: "online_bank",  label: "Online Bank Transfer", icon: "swap_horiz" },
  { id: "bank",         label: "Bank Deposit",         icon: "account_balance" },
];
const TYPE_ITEMS = [
  { id: "cash",     label: "Cash",     icon: "payments" },
  { id: "food",     label: "Food",     icon: "restaurant" },
  { id: "medicine", label: "Medicine", icon: "medication" },
  { id: "clothes",  label: "Clothes",  icon: "checkroom" },
];

function TypeBtn({ item, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
        padding: "14px 10px", borderRadius: 12, cursor: "pointer", flex: 1,
        border: selected ? "2px solid #146C94" : "1.5px solid #D8E0E7",
        background: selected ? "#E7F1F6" : "#fff",
        color: selected ? "#0A2947" : "#526273",
        transition: "all .12s",
      }}
    >
      <span className="ms" style={{ fontSize: 22 }}>{item.icon}</span>
      <span style={{ fontSize: 12.5, fontWeight: 600 }}>{item.label}</span>
    </button>
  );
}

export default function DonateModal({ campaign, onClose }) {
  const [type,     setType]     = useState("cash");
  const [amount,   setAmount]   = useState(5000);
  const [custom,   setCustom]   = useState("");
  const [method,   setMethod]   = useState("stripe");
  const [depositReference, setDepositReference] = useState("");
  const [delivery, setDelivery] = useState("dropoff");
  const [centreId, setCentreId] = useState(null);
  const [pickup,   setPickup]   = useState({ address: "", date: "", time: "Morning (8am–12pm)" });
  const [step,     setStep]     = useState("form"); // form | success
  const [receiptNo, setReceiptNo]   = useState(null);
  const [donationStatus, setDonationStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState(null);
  const [stripePromise, setStripePromise] = useState(null);

  const [nearbyOrgs, setNearbyOrgs]   = useState([]);
  const [nearbyState, setNearbyState] = useState("idle"); // idle | locating | loading | done | error

  const finalAmount = custom ? Number(custom) : amount;
  const bankDetails = campaign?.organisation?.bankDetails;

  useEffect(() => {
    let active = true;
    fetchPaymentConfig()
      .then((config) => {
        if (!active) return;
        setPaymentConfig(config);
        if (config.stripePublishableKey) setStripePromise(loadStripe(config.stripePublishableKey));
      })
      .catch(() => active && setPaymentConfig({ paypalClientId: null, stripePublishableKey: null }));
    return () => { active = false; };
  }, []);

  // Find nearby verified relief organisations for in-kind drop-off using the
  // donor's live location — replaces the old hardcoded centre list.
  useEffect(() => {
    if (type === "cash" || delivery !== "dropoff" || nearbyState !== "idle") return;
    if (!navigator.geolocation) { setNearbyState("error"); return; }

    setNearbyState("locating");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setNearbyState("loading");
        try {
          const orgs = await fetchNearbyOrganisations(pos.coords.latitude, pos.coords.longitude, 100);
          setNearbyOrgs(orgs);
          setNearbyState("done");
        } catch {
          setNearbyState("error");
        }
      },
      () => setNearbyState("error"),
      { timeout: 8000 }
    );
  }, [type, delivery, nearbyState]);

  const handleSubmit = async () => {
    if (type === "cash" && !finalAmount) { toast.error("Choose or enter an amount"); return; }
    if (type === "cash" && (method === "bank" || method === "online_bank") && !depositReference.trim()) { toast.error("Enter your deposit slip / reference number"); return; }
    if (type !== "cash" && delivery === "dropoff" && !centreId) { toast.error("Select a nearby organisation"); return; }
    if (type !== "cash" && delivery === "pickup" && !pickup.address) { toast.error("Enter pickup address"); return; }
    setSubmitting(true);
    try {
      const donationType = type === "cash" ? "Cash" : type.charAt(0).toUpperCase() + type.slice(1);
      const donation = await createDonation({
        campaignId: campaign?._id,
        type: donationType,
        amount: type === "cash" ? finalAmount : 0,
        paymentMethod: type === "cash" ? (method === "bank" ? "bank_deposit" : method === "online_bank" ? "online_bank_transfer" : method) : undefined,
        depositReference: type === "cash" && (method === "bank" || method === "online_bank") ? depositReference.trim() : undefined,
        delivery: type === "cash" ? undefined : {
          method: delivery,
          centreId: delivery === "dropoff" ? centreId : undefined,
          pickupAddress: delivery === "pickup" ? pickup.address.trim() : undefined,
          pickupDate: delivery === "pickup" ? pickup.date || undefined : undefined,
          pickupTime: delivery === "pickup" ? pickup.time : undefined,
        },
      });
      setReceiptNo(donation.receiptNo);
      setDonationStatus(donation.status);
      setStep("success");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // PayPal charges USD, not LKR — the backend creates the order (converting
  // the amount) and is the only side that ever marks it Confirmed, only
  // after independently verifying the capture with PayPal.
  const handlePaypalCreateOrder = async () => {
    if (!finalAmount) { toast.error("Choose or enter an amount"); throw new Error("no amount"); }
    try {
      return await createPaypalOrder({ campaignId: campaign?._id, amount: finalAmount });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not start PayPal checkout");
      throw err;
    }
  };

  const handlePaypalApprove = async (data) => {
    try {
      const donation = await capturePaypalOrder(data.orderID);
      setReceiptNo(donation.receiptNo);
      setDonationStatus(donation.status);
      setStep("success");
    } catch (err) {
      toast.error(err.response?.data?.message || "PayPal payment could not be confirmed");
    }
  };

  const tint = campaign?.tint || "linear-gradient(135deg,#0A2947,#146C94)";

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.55)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 520, maxHeight: "92vh", overflowY: "auto", boxShadow: "0 30px 70px -30px rgba(0,0,0,.6)" }}>

        {/* Header */}
        <div style={{ height: 90, background: tint, borderRadius: "20px 20px 0 0", position: "relative", display: "flex", alignItems: "flex-end", padding: "16px 22px" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.3))", borderRadius: "20px 20px 0 0" }} />
          <div style={{ position: "relative", color: "#fff" }}>
            <div style={{ fontSize: 12, fontWeight: 600, opacity: .85, marginBottom: 2 }}>{campaign?.organisation?.orgName || campaign?.org}</div>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 19, fontWeight: 600, lineHeight: 1.2 }}>{campaign?.title || campaign?.name}</div>
          </div>
          <button onClick={onClose} style={{ position: "absolute", top: 14, right: 14, background: "rgba(255,255,255,.2)", border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", color: "#fff", display: "grid", placeItems: "center" }}>
            <span className="ms" style={{ fontSize: 18 }}>close</span>
          </button>
        </div>

        <div style={{ padding: "22px 24px 28px" }}>
          {step === "form" ? (
            <>
              {/* Donation type */}
              <div style={{ fontSize: 12, fontWeight: 600, color: "#6B7785", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 10 }}>Donation type</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
                {TYPE_ITEMS.map((t) => <TypeBtn key={t.id} item={t} selected={type === t.id} onClick={() => { setType(t.id); setCentreId(null); }} />)}
              </div>

              {/* CASH */}
              {type === "cash" && (
                <>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#6B7785", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 10 }}>Amount (LKR)</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 12 }}>
                    {PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => { setAmount(p); setCustom(""); }}
                        style={{ border: amount === p && !custom ? "2px solid #146C94" : "1.5px solid #D8E0E7", background: amount === p && !custom ? "#E7F1F6" : "#fff", color: amount === p && !custom ? "#0A2947" : "#526273", borderRadius: 10, padding: "10px 6px", font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer" }}
                      >
                        Rs {p.toLocaleString()}
                      </button>
                    ))}
                  </div>
                  <input
                    placeholder="Or enter custom amount"
                    value={custom}
                    onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))}
                    style={{ width: "100%", border: "1px solid #D8E0E7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box", marginBottom: 18 }}
                  />
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#6B7785", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 10 }}>Payment method</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 22 }}>
                    {METHODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 11, border: method === m.id ? "2px solid #146C94" : "1.5px solid #D8E0E7", background: method === m.id ? "#E7F1F6" : "#fff", cursor: "pointer" }}
                      >
                        <span className="ms" style={{ fontSize: 20, color: method === m.id ? "#146C94" : "#6B7785" }}>{m.icon}</span>
                        <span style={{ fontWeight: 600, fontSize: 14, color: method === m.id ? "#0A2947" : "#526273" }}>{m.label}</span>
                        {method === m.id && <span className="ms" style={{ fontSize: 18, color: "#146C94", marginLeft: "auto" }}>check_circle</span>}
                      </button>
                    ))}
                  </div>

                  {/* Bank deposit / online bank transfer details */}
                  {(method === "bank" || method === "online_bank") && (
                    <div style={{ marginBottom: 22 }}>
                      {bankDetails?.accountNumber ? (
                        <div style={{ background: "#F4F7F9", borderRadius: 12, padding: "14px 16px", marginBottom: 12 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: "#526273", marginBottom: 8 }}>
                            {method === "online_bank" ? "Transfer to this account via internet banking" : "Deposit to this account"}
                          </div>
                          {[
                            ["Bank", bankDetails.bankName],
                            ["Account name", bankDetails.accountName],
                            ["Account number", bankDetails.accountNumber],
                            ["Branch", bankDetails.branch],
                          ].filter(([, v]) => v).map(([label, value]) => (
                            <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0" }}>
                              <span style={{ color: "#6B7785" }}>{label}</span>
                              <span style={{ fontWeight: 600, color: "#1F2937" }}>{value}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ padding: "12px 14px", borderRadius: 11, background: "#FBE9E9", color: "#C62828", fontSize: 13, marginBottom: 12 }}>
                          This organisation hasn't added bank account details yet — try another payment method.
                        </div>
                      )}
                      <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 6 }}>
                        {method === "online_bank" ? "Transaction / reference number" : "Deposit slip / reference number"}
                      </label>
                      <input
                        placeholder={method === "online_bank" ? "e.g. TXN123456 or bank reference" : "e.g. slip no. or bank reference"}
                        value={depositReference}
                        onChange={(e) => setDepositReference(e.target.value)}
                        style={{ width: "100%", border: "1px solid #D8E0E7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box" }}
                      />
                      <div style={{ fontSize: 11.5, color: "#6B7785", marginTop: 8, lineHeight: 1.5 }}>
                        Your donation will show as <b>pending</b> until the organisation confirms the deposit was received.
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* IN-KIND */}
              {type !== "cash" && (
                <>
                  {/* Delivery toggle */}
                  <div style={{ display: "flex", gap: 4, background: "#F4F7F9", borderRadius: 12, padding: 4, marginBottom: 18 }}>
                    {[{ id: "dropoff", label: "Drop off myself", icon: "store" }, { id: "pickup", label: "Request pickup", icon: "local_shipping" }].map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDelivery(d.id)}
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, border: "none", borderRadius: 9, padding: "10px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", background: delivery === d.id ? "#fff" : "transparent", color: delivery === d.id ? "#1F2937" : "#526273", boxShadow: delivery === d.id ? "0 1px 4px rgba(31,41,55,.12)" : "none" }}
                      >
                        <span className="ms" style={{ fontSize: 17 }}>{d.icon}</span>{d.label}
                      </button>
                    ))}
                  </div>

                  {/* Drop off — nearest verified organisations, by real location */}
                  {delivery === "dropoff" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 18 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", marginBottom: 4 }}>Nearest verified relief organisations</div>
                      {(nearbyState === "locating" || nearbyState === "loading") && (
                        <div style={{ padding: "14px", borderRadius: 11, background: "#F4F7F9", color: "#526273", fontSize: 13 }}>
                          {nearbyState === "locating" ? "Finding your location…" : "Looking up nearby organisations…"}
                        </div>
                      )}
                      {nearbyState === "error" && (
                        <div style={{ padding: "14px", borderRadius: 11, background: "#FBE9E9", color: "#C62828", fontSize: 13 }}>
                          Couldn't get your location. Enable location access in your browser, or choose "Request pickup" instead.
                        </div>
                      )}
                      {nearbyState === "done" && nearbyOrgs.length === 0 && (
                        <div style={{ padding: "14px", borderRadius: 11, background: "#FBE9E9", color: "#C62828", fontSize: 13 }}>
                          No verified organisations found within 100km. Try "Request pickup" instead.
                        </div>
                      )}
                      {nearbyState === "done" && nearbyOrgs.map((o) => (
                        <button
                          key={o._id}
                          type="button"
                          onClick={() => setCentreId(o._id)}
                          style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px", borderRadius: 12, border: centreId === o._id ? "2px solid #146C94" : "1.5px solid #D8E0E7", background: centreId === o._id ? "#E7F1F6" : "#fff", cursor: "pointer", textAlign: "left" }}
                        >
                          <span className="ms" style={{ fontSize: 20, color: centreId === o._id ? "#146C94" : "#6B7785", marginTop: 1 }}>warehouse</span>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14, color: centreId === o._id ? "#0A2947" : "#1F2937" }}>{o.orgName}</div>
                            <div style={{ fontSize: 12, color: "#6B7785", marginTop: 2 }}>{o.distanceKm} km away{o.district ? ` · ${o.district}` : ""}</div>
                          </div>
                          {centreId === o._id && <span className="ms" style={{ fontSize: 18, color: "#146C94", marginLeft: "auto" }}>check_circle</span>}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Pickup form */}
                  {delivery === "pickup" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
                      <div>
                        <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 6 }}>Pickup address</label>
                        <input placeholder="Your address" value={pickup.address} onChange={(e) => setPickup((p) => ({ ...p, address: e.target.value }))}
                          style={{ width: "100%", border: "1px solid #D8E0E7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box" }} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <div>
                          <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 6 }}>Preferred date</label>
                          <input type="date" value={pickup.date} onChange={(e) => setPickup((p) => ({ ...p, date: e.target.value }))}
                            style={{ width: "100%", border: "1px solid #D8E0E7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box" }} />
                        </div>
                        <div>
                          <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 6 }}>Time window</label>
                          <select value={pickup.time} onChange={(e) => setPickup((p) => ({ ...p, time: e.target.value }))}
                            style={{ width: "100%", border: "1px solid #D8E0E7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box", background: "#fff" }}>
                            <option>Morning (8am–12pm)</option>
                            <option>Afternoon (12pm–5pm)</option>
                            <option>Evening (5pm–8pm)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Summary + Confirm */}
              <div style={{ background: "#F4F7F9", borderRadius: 12, padding: "14px 16px", marginBottom: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, color: "#526273" }}>
                  <span>Donation type</span>
                  <span style={{ fontWeight: 600, color: "#1F2937", textTransform: "capitalize" }}>{type}</span>
                </div>
                {type === "cash" && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, color: "#526273", marginTop: 6 }}>
                    <span>Amount</span>
                    <span style={{ fontWeight: 700, color: "#0A2947", fontSize: 15 }}>Rs {finalAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>
              {type === "cash" && method === "paypal" ? (
                paymentConfig?.paypalClientId ? (
                  <PayPalScriptProvider options={{ "client-id": paymentConfig.paypalClientId, currency: "USD" }}>
                    <PayPalButtons
                      style={{ layout: "horizontal", height: 48 }}
                      disabled={!finalAmount}
                      createOrder={handlePaypalCreateOrder}
                      onApprove={handlePaypalApprove}
                      onError={() => toast.error("PayPal checkout failed. Please try again.")}
                    />
                  </PayPalScriptProvider>
                ) : (
                  <div style={{ padding: "14px 16px", borderRadius: 11, background: "#FBE9E9", color: "#C62828", fontSize: 13 }}>
                    PayPal isn't configured yet — choose another payment method.
                  </div>
                )
              ) : type === "cash" && method === "stripe" ? (
                stripePromise ? (
                  <Elements stripe={stripePromise}>
                    <StripeCheckoutForm
                      campaignId={campaign?._id}
                      amount={finalAmount}
                      onSuccess={(donation) => {
                        setReceiptNo(donation.receiptNo);
                        setDonationStatus(donation.status);
                        setStep("success");
                      }}
                    />
                  </Elements>
                ) : (
                  <div style={{ padding: "14px 16px", borderRadius: 11, background: "#FBE9E9", color: "#C62828", fontSize: 13 }}>
                    Card payments aren't configured yet — choose another payment method.
                  </div>
                )
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{ width: "100%", border: "none", background: "#146C94", color: "#fff", borderRadius: 12, padding: 15, font: "600 15.5px 'Hanken Grotesk'", cursor: submitting ? "default" : "pointer", opacity: submitting ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 10px 24px -10px rgba(20,108,148,.7)" }}
                >
                  <span className={`ms ${submitting ? "animate-spin" : ""}`} style={{ fontSize: 20 }}>{submitting ? "progress_activity" : "favorite"}</span>
                  {submitting ? "Processing…" : type === "cash" ? `Donate Rs ${finalAmount.toLocaleString()}` : `Confirm ${delivery === "dropoff" ? "drop-off" : "pickup"}`}
                </button>
              )}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 12, fontSize: 11.5, color: "#6B7785" }}>
                <span className="ms" style={{ fontSize: 15 }}>verified</span>Verified org · Stripe, PayPal &amp; bank deposit accepted
              </div>
            </>
          ) : (
            /* SUCCESS */
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: donationStatus === "Pending" ? "#FFF1E3" : "#E8F3EE", display: "grid", placeItems: "center", margin: "0 auto 16px" }}>
                <span className="ms" style={{ fontSize: 34, color: donationStatus === "Pending" ? "#F28C28" : "#2E7D5B" }}>{donationStatus === "Pending" ? "hourglass_top" : "check_circle"}</span>
              </div>
              <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600, margin: "0 0 6px" }}>
                {donationStatus === "Pending" && type === "cash" ? "Donation recorded — pending confirmation"
                  : donationStatus === "Pending" && delivery === "dropoff" ? "Drop-off recorded — pending confirmation"
                  : donationStatus === "Pending" && delivery === "pickup" ? "Pickup scheduled — pending confirmation"
                  : "Donation confirmed!"}
              </h2>
              <p style={{ fontSize: 14, color: "#526273", margin: "0 0 22px" }}>
                {donationStatus === "Pending" && type === "cash" ? "The organisation will confirm once your bank deposit is received."
                  : donationStatus === "Pending" && delivery === "dropoff" ? "Show this reference at the collection centre — the organisation will confirm once received."
                  : donationStatus === "Pending" && delivery === "pickup" ? "Our team will coordinate the pickup and confirm once received."
                  : "Your payment has been processed successfully."}
              </p>
              <div style={{ background: "#F4F7F9", borderRadius: 14, padding: "18px 20px", textAlign: "left", marginBottom: 22 }}>
                {[
                  { label: "Receipt no.", value: receiptNo },
                  { label: "Campaign",    value: campaign?.title || campaign?.name },
                  { label: "Organisation",value: campaign?.organisation?.orgName || campaign?.org },
                  type === "cash"
                    ? { label: "Amount",  value: `Rs ${finalAmount.toLocaleString()}` }
                    : { label: "Type",    value: type.charAt(0).toUpperCase() + type.slice(1) },
                  method === "bank" && type === "cash" ? { label: "Reference", value: depositReference } : null,
                  { label: "Status",      value: donationStatus === "Pending" ? "Pending organisation confirmation" : type === "cash" ? "Payment confirmed" : delivery === "dropoff" ? "Awaiting drop-off" : "Pickup scheduled" },
                ].filter(Boolean).map((r) => (
                  <div key={r.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, paddingBottom: 10, marginBottom: 10, borderBottom: "1px solid #D8E0E7" }}>
                    <span style={{ color: "#6B7785" }}>{r.label}</span>
                    <span style={{ fontWeight: 600, color: "#1F2937" }}>{r.value}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={onClose}
                style={{ width: "100%", border: "none", background: "#146C94", color: "#fff", borderRadius: 11, padding: "13px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer" }}
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

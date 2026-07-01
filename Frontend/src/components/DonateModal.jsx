import { useState } from "react";
import toast from "react-hot-toast";
import { createDonation } from "../services/donationService.js";

const PRESETS  = [2500, 5000, 10000, 25000];
const METHODS  = [
  { id: "stripe",  label: "Stripe",  icon: "credit_card" },
  { id: "paypal",  label: "PayPal",  icon: "account_balance_wallet" },
  { id: "local",   label: "Local gateway", icon: "smartphone" },
];
const CENTRES  = [
  { id: 1, name: "Colombo Collection Hub",    dist: "0.8 km", hours: "8am – 6pm",   accepts: ["food","medicine","clothes"] },
  { id: 2, name: "Dehiwala Drop-off Point",   dist: "2.3 km", hours: "9am – 5pm",   accepts: ["food","clothes"] },
  { id: 3, name: "Nugegoda Medical Store",    dist: "3.1 km", hours: "24 hours",     accepts: ["medicine"] },
  { id: 4, name: "Ratnapura Relief Centre",   dist: "80 km",  hours: "7am – 7pm",   accepts: ["food","medicine","clothes"] },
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
        border: selected ? "2px solid #618764" : "1.5px solid #e0e5df",
        background: selected ? "#e6efe6" : "#fff",
        color: selected ? "#2f4a33" : "#5b665d",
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
  const [delivery, setDelivery] = useState("dropoff");
  const [centreId, setCentreId] = useState(null);
  const [pickup,   setPickup]   = useState({ address: "", date: "", time: "Morning (8am–12pm)" });
  const [step,     setStep]     = useState("form"); // form | success
  const [receiptNo, setReceiptNo] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const finalAmount = custom ? Number(custom) : amount;
  const filteredCentres = type === "cash" ? [] : CENTRES.filter((c) => c.accepts.includes(type));

  const handleSubmit = async () => {
    if (type === "cash" && !finalAmount) { toast.error("Choose or enter an amount"); return; }
    if (type !== "cash" && delivery === "dropoff" && !centreId) { toast.error("Select a collection centre"); return; }
    if (type !== "cash" && delivery === "pickup" && !pickup.address) { toast.error("Enter pickup address"); return; }
    setSubmitting(true);
    try {
      const donationType = type === "cash" ? "Cash" : type.charAt(0).toUpperCase() + type.slice(1);
      const donation = await createDonation({
        campaignId: campaign?._id,
        type: donationType,
        amount: type === "cash" ? finalAmount : 0,
        paymentMethod: type === "cash" ? method : undefined,
      });
      setReceiptNo(donation.receiptNo);
      setStep("success");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const tint = campaign?.tint || "linear-gradient(135deg,#39606b,#6c9aa0)";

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
              <div style={{ fontSize: 12, fontWeight: 600, color: "#8a948b", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 10 }}>Donation type</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
                {TYPE_ITEMS.map((t) => <TypeBtn key={t.id} item={t} selected={type === t.id} onClick={() => { setType(t.id); setCentreId(null); }} />)}
              </div>

              {/* CASH */}
              {type === "cash" && (
                <>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#8a948b", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 10 }}>Amount (LKR)</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 12 }}>
                    {PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => { setAmount(p); setCustom(""); }}
                        style={{ border: amount === p && !custom ? "2px solid #618764" : "1.5px solid #e0e5df", background: amount === p && !custom ? "#e6efe6" : "#fff", color: amount === p && !custom ? "#2f4a33" : "#5b665d", borderRadius: 10, padding: "10px 6px", font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer" }}
                      >
                        Rs {p.toLocaleString()}
                      </button>
                    ))}
                  </div>
                  <input
                    placeholder="Or enter custom amount"
                    value={custom}
                    onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))}
                    style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box", marginBottom: 18 }}
                  />
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#8a948b", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 10 }}>Payment method</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 22 }}>
                    {METHODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 11, border: method === m.id ? "2px solid #618764" : "1.5px solid #e0e5df", background: method === m.id ? "#e6efe6" : "#fff", cursor: "pointer" }}
                      >
                        <span className="ms" style={{ fontSize: 20, color: method === m.id ? "#618764" : "#97a098" }}>{m.icon}</span>
                        <span style={{ fontWeight: 600, fontSize: 14, color: method === m.id ? "#2f4a33" : "#5b665d" }}>{m.label}</span>
                        {method === m.id && <span className="ms" style={{ fontSize: 18, color: "#618764", marginLeft: "auto" }}>check_circle</span>}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* IN-KIND */}
              {type !== "cash" && (
                <>
                  {/* Delivery toggle */}
                  <div style={{ display: "flex", gap: 4, background: "#eceeea", borderRadius: 12, padding: 4, marginBottom: 18 }}>
                    {[{ id: "dropoff", label: "Drop off myself", icon: "store" }, { id: "pickup", label: "Request pickup", icon: "local_shipping" }].map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDelivery(d.id)}
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, border: "none", borderRadius: 9, padding: "10px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", background: delivery === d.id ? "#fff" : "transparent", color: delivery === d.id ? "#27302a" : "#6b756d", boxShadow: delivery === d.id ? "0 1px 4px rgba(31,38,34,.12)" : "none" }}
                      >
                        <span className="ms" style={{ fontSize: 17 }}>{d.icon}</span>{d.label}
                      </button>
                    ))}
                  </div>

                  {/* Drop off — centre list */}
                  {delivery === "dropoff" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 18 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", marginBottom: 4 }}>Nearest collection points — accepts <b>{type}</b></div>
                      {filteredCentres.length === 0
                        ? <div style={{ padding: "14px", borderRadius: 11, background: "#f7e7df", color: "#8a402a", fontSize: 13 }}>No centres in your area accept {type} donations currently.</div>
                        : filteredCentres.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCentreId(c.id)}
                            style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px", borderRadius: 12, border: centreId === c.id ? "2px solid #618764" : "1.5px solid #e0e5df", background: centreId === c.id ? "#e6efe6" : "#fff", cursor: "pointer", textAlign: "left" }}
                          >
                            <span className="ms" style={{ fontSize: 20, color: centreId === c.id ? "#618764" : "#97a098", marginTop: 1 }}>warehouse</span>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 14, color: centreId === c.id ? "#2f4a33" : "#27302a" }}>{c.name}</div>
                              <div style={{ fontSize: 12, color: "#7c857d", marginTop: 2 }}>{c.dist} · Open {c.hours}</div>
                            </div>
                            {centreId === c.id && <span className="ms" style={{ fontSize: 18, color: "#618764", marginLeft: "auto" }}>check_circle</span>}
                          </button>
                        ))
                      }
                    </div>
                  )}

                  {/* Pickup form */}
                  {delivery === "pickup" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
                      <div>
                        <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Pickup address</label>
                        <input placeholder="Your address" value={pickup.address} onChange={(e) => setPickup((p) => ({ ...p, address: e.target.value }))}
                          style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box" }} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <div>
                          <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Preferred date</label>
                          <input type="date" value={pickup.date} onChange={(e) => setPickup((p) => ({ ...p, date: e.target.value }))}
                            style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box" }} />
                        </div>
                        <div>
                          <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Time window</label>
                          <select value={pickup.time} onChange={(e) => setPickup((p) => ({ ...p, time: e.target.value }))}
                            style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", boxSizing: "border-box", background: "#fff" }}>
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
              <div style={{ background: "#f6f7f4", borderRadius: 12, padding: "14px 16px", marginBottom: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, color: "#5b665d" }}>
                  <span>Donation type</span>
                  <span style={{ fontWeight: 600, color: "#27302a", textTransform: "capitalize" }}>{type}</span>
                </div>
                {type === "cash" && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, color: "#5b665d", marginTop: 6 }}>
                    <span>Amount</span>
                    <span style={{ fontWeight: 700, color: "#2f4a33", fontSize: 15 }}>Rs {finalAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                style={{ width: "100%", border: "none", background: "#618764", color: "#fff", borderRadius: 12, padding: 15, font: "600 15.5px 'Hanken Grotesk'", cursor: submitting ? "default" : "pointer", opacity: submitting ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 10px 24px -10px rgba(97,135,100,.7)" }}
              >
                <span className={`ms ${submitting ? "animate-spin" : ""}`} style={{ fontSize: 20 }}>{submitting ? "progress_activity" : "favorite"}</span>
                {submitting ? "Processing…" : type === "cash" ? `Donate Rs ${finalAmount.toLocaleString()}` : `Confirm ${delivery === "dropoff" ? "drop-off" : "pickup"}`}
              </button>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 12, fontSize: 11.5, color: "#8a948b" }}>
                <span className="ms" style={{ fontSize: 15 }}>verified</span>Verified org · Stripe &amp; PayPal secured
              </div>
            </>
          ) : (
            /* SUCCESS */
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#e3f0e6", display: "grid", placeItems: "center", margin: "0 auto 16px" }}>
                <span className="ms" style={{ fontSize: 34, color: "#2f6b41" }}>check_circle</span>
              </div>
              <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600, margin: "0 0 6px" }}>
                {type === "cash" ? "Donation confirmed!" : delivery === "dropoff" ? "Drop-off reference ready!" : "Pickup scheduled!"}
              </h2>
              <p style={{ fontSize: 14, color: "#6b756d", margin: "0 0 22px" }}>
                {type === "cash" ? "Your payment has been processed successfully." : delivery === "dropoff" ? "Show this reference at the collection centre." : "Our team will coordinate the pickup."}
              </p>
              <div style={{ background: "#f6f7f4", borderRadius: 14, padding: "18px 20px", textAlign: "left", marginBottom: 22 }}>
                {[
                  { label: "Receipt no.", value: receiptNo },
                  { label: "Campaign",    value: campaign?.title || campaign?.name },
                  { label: "Organisation",value: campaign?.organisation?.orgName || campaign?.org },
                  type === "cash"
                    ? { label: "Amount",  value: `Rs ${finalAmount.toLocaleString()}` }
                    : { label: "Type",    value: type.charAt(0).toUpperCase() + type.slice(1) },
                  { label: "Status",      value: type === "cash" ? "Payment confirmed" : delivery === "dropoff" ? "Awaiting drop-off" : "Pickup scheduled" },
                ].map((r) => (
                  <div key={r.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, paddingBottom: 10, marginBottom: 10, borderBottom: "1px solid #e6e9e4" }}>
                    <span style={{ color: "#7c857d" }}>{r.label}</span>
                    <span style={{ fontWeight: 600, color: "#27302a" }}>{r.value}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={onClose}
                style={{ width: "100%", border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "13px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer" }}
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

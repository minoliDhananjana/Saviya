import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { createShortage, deleteShortage, fetchOrgShortages, updateShortage } from "../../services/shortageService.js";

const TYPES = ["Food", "Medicine", "Clothing", "Shelter", "Water"];
const UNITS = ["kg", "packs", "boxes", "litres", "items"];
const EMPTY = { item: "", type: "Food", zone: "", haveQuantity: "0", needQuantity: "", unit: "items" };

function priority(have, need) {
  const ratio = need > 0 ? have / need : 0;
  if (ratio < .35) return { label: "Critical", fg: "#C62828", bg: "#FBE9E9" };
  if (ratio < .6) return { label: "Urgent", fg: "#F28C28", bg: "#FFF1E3" };
  return { label: "Moderate", fg: "#2E7D5B", bg: "#E8F3EE" };
}

const inputStyle = { width: "100%", border: "1px solid #D8E0E7", borderRadius: 9, padding: "9px 11px", font: "400 13.5px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none", background: "#fff" };

export default function ShortageReports() {
  const navigate = useNavigate();
  const { data: shortages, loading, error, refetch } = useFetch(fetchOrgShortages);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleLog = async (event) => {
    event.preventDefault();
    if (!form.item.trim() || !form.zone.trim() || !(Number(form.needQuantity) > 0) || Number(form.haveQuantity) < 0) {
      toast.error("Enter a supply item, zone, and valid quantities");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, haveQuantity: Number(form.haveQuantity), needQuantity: Number(form.needQuantity) };
      if (editingId) await updateShortage(editingId, payload);
      else await createShortage(payload);
      toast.success(editingId ? "Emergency request updated" : "Emergency request published");
      setForm(EMPTY);
      setEditingId(null);
      setShowForm(false);
      await refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not publish request");
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (request) => {
    setForm({
      item: request.item,
      type: request.type,
      zone: request.zone,
      haveQuantity: String(request.haveQuantity),
      needQuantity: String(request.needQuantity),
      unit: request.unit || "items",
    });
    setEditingId(request._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Remove this emergency request?")) return;
    setDeleting(id);
    try {
      await deleteShortage(id);
      toast.success("Emergency request removed");
      await refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove request");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <PortalLayout
      title="Emergency requests"
      subtitle="Publish quantified supply needs by type and affected zone."
      actions={<button onClick={() => setShowForm((value) => !value)} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer" }}>{showForm ? "Close form" : "+ New request"}</button>}
    >
      {showForm && (
        <form onSubmit={handleLog} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22, marginBottom: 18 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, margin: "0 0 14px" }}>{editingId ? "Update emergency request" : "Post quantified supply need"}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr .75fr .75fr .75fr", gap: 12 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Supply item<input value={form.item} onChange={update("item")} style={{ ...inputStyle, marginTop: 5 }} placeholder="e.g. Rice packs" /></label>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Type<select value={form.type} onChange={update("type")} style={{ ...inputStyle, marginTop: 5 }}>{TYPES.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Affected zone<input value={form.zone} onChange={update("zone")} style={{ ...inputStyle, marginTop: 5 }} placeholder="e.g. Gampaha" /></label>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Available<input type="number" min="0" value={form.haveQuantity} onChange={update("haveQuantity")} style={{ ...inputStyle, marginTop: 5 }} /></label>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Required<input type="number" min="1" value={form.needQuantity} onChange={update("needQuantity")} style={{ ...inputStyle, marginTop: 5 }} /></label>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Unit<select value={form.unit} onChange={update("unit")} style={{ ...inputStyle, marginTop: 5 }}>{UNITS.map((unit) => <option key={unit}>{unit}</option>)}</select></label>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 15 }}>
            <button type="submit" disabled={saving} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 9, padding: "10px 18px", fontWeight: 600, cursor: "pointer", opacity: saving ? .65 : 1 }}>{saving ? "Saving..." : editingId ? "Save changes" : "Publish request"}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setForm(EMPTY); }} style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "10px 16px", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading requests...</div>}
      {error && <div style={{ padding: 18, color: "#C62828", background: "#FBE9E9", borderRadius: 12 }}>{error}</div>}
      {!loading && !error && (shortages || []).length === 0 && <div style={{ padding: 48, textAlign: "center", color: "#6B7785", background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16 }}>No emergency requests published yet.</div>}

      {!loading && !error && (shortages || []).length > 0 && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1.5fr 1fr auto", gap: 14, padding: "14px 22px", background: "#F4F7F9", fontSize: 12, fontWeight: 600, color: "#6B7785", textTransform: "uppercase" }}><div>Supply</div><div>Type</div><div>Zone</div><div>Quantity</div><div>Priority</div><div /></div>
          {shortages.map((request) => {
            const have = request.haveQuantity || 0;
            const need = request.needQuantity || 0;
            const pct = Math.min(100, Math.round((have / Math.max(need, 1)) * 100));
            const status = priority(have, need);
            return (
              <div key={request._id} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1.5fr 1fr auto", gap: 14, padding: "15px 22px", borderTop: "1px solid #F4F7F9", alignItems: "center" }}>
                <div style={{ fontWeight: 600 }}>{request.item}</div><div style={{ color: "#526273" }}>{request.type}</div><div style={{ color: "#526273" }}>{request.zone}</div>
                <div><div style={{ height: 7, background: "#F4F7F9", borderRadius: 6, overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", background: "#146C94" }} /></div><div style={{ fontSize: 11.5, color: "#6B7785", marginTop: 4 }}>{have} {request.unit || "items"} available / {need} {request.unit || "items"} required ({Math.max(0, need - have)} short)</div></div>
                <div><span style={{ fontSize: 11.5, fontWeight: 600, color: status.fg, background: status.bg, padding: "4px 10px", borderRadius: 999 }}>{status.label}</span></div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => beginEdit(request)} style={{ border: "1px solid #D8E0E7", background: "#fff", color: "#146C94", borderRadius: 8, padding: "7px 10px", cursor: "pointer" }}>Edit</button>
                  <button onClick={() => navigate(`/app/org/centers?request=${request._id}`)} style={{ border: "1px solid #D8E0E7", background: "#fff", color: "#2E7D5B", borderRadius: 8, padding: "7px 10px", cursor: "pointer" }}>Map</button>
                  <button onClick={() => remove(request._id)} disabled={deleting === request._id} style={{ border: "1px solid #D8E0E7", background: "#fff", color: "#C62828", borderRadius: 8, padding: "7px 10px", cursor: "pointer" }}>{deleting === request._id ? "..." : "Remove"}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
}

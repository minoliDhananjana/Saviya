import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchPendingCampaigns, updateCampaignStatus } from "../../services/campaignService.js";

function fmtTarget(n) {
  if (n >= 1000000) return `Rs ${(n / 1000000).toFixed(1)}M`;
  return `Rs ${(n / 1000).toFixed(0)}k`;
}

export default function ApproveCampaigns() {
  const { data: campaigns, loading, error, refetch } = useFetch(fetchPendingCampaigns);

  const approve = async (id) => {
    try {
      await updateCampaignStatus(id, "active");
      toast.success("Campaign approved and published");
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not approve campaign");
    }
  };

  return (
    <PortalLayout title="Approve campaigns" subtitle="Review every campaign before it goes live to donors.">
      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading pending campaigns…</div>}
      {error   && <div style={{ padding: 16, color: "#C62828" }}>{error}</div>}

      {!loading && !error && (campaigns || []).length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 48, textAlign: "center", color: "#6B7785" }}>
          <span className="ms" style={{ fontSize: 40, display: "block", marginBottom: 12 }}>check_circle</span>
          <div style={{ fontSize: 15, fontWeight: 600 }}>All campaigns reviewed</div>
        </div>
      ) : !loading && !error && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {campaigns.map((c) => (
            <div key={c._id} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "1fr auto", gap: 18, alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5 }}>
                  <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>{c.title}</h3>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 999,
                    color: c.organisation?.isVerified ? "#2E7D5B" : "#F28C28",
                    background: c.organisation?.isVerified ? "#E8F3EE" : "#FFF1E3",
                  }}>
                    {c.organisation?.isVerified ? "Verified org" : "Unverified org"}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#526273", flexWrap: "wrap" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span className="ms" style={{ fontSize: 15 }}>corporate_fare</span>{c.organisation?.orgName || "—"}
                  </span>
                  <span>{c.type}</span>
                  <span>Target {fmtTarget(c.targetAmount || 0)}</span>
                  <span>Submitted {new Date(c.createdAt).toLocaleDateString("en-LK")}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 9 }}>
                <button onClick={() => toast("Requesting changes isn't available yet — reach out to the org directly", { icon: "🚧" })}
                  style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "9px 14px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#1F2937" }}>
                  Request changes
                </button>
                <button onClick={() => approve(c._id)}
                  style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                  Approve & publish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}

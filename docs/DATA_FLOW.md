# Saviya — Data Flow & Feature Reference

This document maps every functional requirement (F01–F40) to the real request/response flow in the codebase, as of 2026-07-01. It replaces an earlier SQL-based sketch of this diagram — **the actual database is MongoDB via Mongoose, not a relational SQL store**, so the language below reflects that (collections instead of tables, `populate()` instead of `JOIN`, no parameterised SQL).

## Corrected architecture

```
Users                              Donor (F01–F11) · Organisation (F12–F26)
                                    Volunteer (F27–F30) · Admin (F31–F40)
  │ HTTPS
  ▼
Frontend    React 19 + Vite · react-router-dom (role-based ProtectedRoute) · Tailwind CSS v4
  │ REST — JSON body / query params · JWT in Authorization: Bearer header (or httpOnly cookie)
  ▼
Backend     Node.js + Express v5 · bcrypt (password hashing) · jsonwebtoken (auth) · authMiddleware (protect/authorize)
  │ Mongoose ODM
  ▼
Database    MongoDB Atlas — 5 collections: users, campaigns, donations, shortages, tasks
  ▲
  │ SDK / client-side
External    Google Maps JavaScript API + Geocoding API (real, wired) · jsPDF (client-side receipt PDFs, real)
            Stripe / PayPal / Nodemailer / Multer / Cloudinary — installed as dependencies but NOT wired to
            any route yet (see "Known gaps" below)
```

**Why 5 collections, not 11:** the original sketch listed `organisations`, `volunteers`, `fund_usage`, `uploads`, `notifications`, `audit_log` as separate tables. In the real schema:
- **organisations** and **volunteers** are not separate collections — they're `User` documents with `role: "organisation"` / `role: "volunteer"` and role-specific fields on the same schema.
- **fund_usage** and **trackingStages** are embedded subdocument arrays inside `Campaign`, not their own collection.
- **uploads**, **notifications**, **audit_log** don't exist yet — there's no file-upload pipeline, no notification system, and no audit logging implemented.

## Legend

Each row below has four columns:

| Column | Meaning |
|---|---|
| **User sends** | The JSON body / query params the browser sends to the backend |
| **API call** | HTTP method + Express route the frontend calls |
| **Database** | The actual Mongoose operation(s) and which collection(s) they touch |
| **Returns** | The JSON response shape, or the client-side/file/email side effect triggered |

Rows marked **⚠ gap** mean the backend endpoint exists and works, but the corresponding frontend page still renders hardcoded mock data instead of calling it — or, for a few rows, neither side exists yet. These are called out explicitly rather than glossed over, since "matching the real implementation" means showing what's actually wired end-to-end today.

---

## Donor (F01–F11)

| # | Feature | User sends | API call | Database | Returns |
|---|---|---|---|---|---|
| F01 | Register as donor | `{ name, email, password, role: "donor" }` | `POST /api/auth/register` | `User.findOne({email})` (dup check) → `User.create({...})` — password hashed via bcrypt in a pre-save hook (12 rounds). Collection: **users** | `{ success, token, user }` + sets httpOnly `jwt` cookie |
| F02 | Log in | `{ email, password }` | `POST /api/auth/login` | `User.findOne({email}).select('+password')`, `user.matchPassword()` (bcrypt.compare). No write. | `{ success, token, user }` + `jwt` cookie; 401 on bad credentials, 403 if `isActive: false` |
| F03 | Dashboard (stats, recent donations, urgent-campaign promo) | none (GET) | `GET /api/donations/mine` + `GET /api/campaigns` (two calls, combined client-side) | `Donation.find({donor:req.user._id}).populate('campaign','title type district')`; `Campaign.find({status:{$in:['active','urgent']}}).populate('organisation','orgName isVerified')` | `{success, donations[]}`, `{success, campaigns[]}` — totals/urgent count computed client-side |
| F04 | Browse campaigns (filter by type) | query param `?type=Flood` (omitted = All) | `GET /api/campaigns` | `Campaign.find({status:{$in:['active','urgent']}, type?}).populate('organisation','orgName isVerified').sort({createdAt:-1})` | `{success, campaigns[]}` |
| F05 | View campaign detail | `:id` in path | `GET /api/campaigns/:id` | `Campaign.findById(id).populate('organisation','orgName isVerified registrationNo')` | `{success, campaign}` (incl. `trackingStages`, `fundUsage`, `needTypes`) or 404 |
| F06 | Donate cash | `{ campaignId, type:"Cash", amount, paymentMethod }` | `POST /api/donations` | `Campaign.findById(campaignId)` (existence check) → `Donation.create({...})` (pre-save hook generates `receiptNo`) → `Campaign.findByIdAndUpdate(campaignId, {$inc:{raisedAmount:amount, donorCount:1}})`. Collections: **campaigns**, **donations** | `{success, donation}` (populated w/ campaign title). **No real payment gateway call** — Stripe/PayPal are UI-only selections; the donation is recorded directly |
| F07 | Donate in-kind (food/medicine/clothes) — drop-off or pickup | `{ campaignId, type:"Food"\|"Medicine"\|"Clothes", amount:0 }` — pickup address/date/time and collection-centre choice are captured in the UI but **not sent to the backend** | `POST /api/donations` | `Donation.create({...})` only — `raisedAmount`/`donorCount` are **not** incremented for non-cash types | `{success, donation}` |
| F08 | Download donation receipt (PDF) | none — runs entirely client-side against already-fetched donation data | *(no API call)* | *(none)* | jsPDF generates and downloads `Saviya-Receipt-<receiptNo>.pdf` in the browser |
| F09 | View donation history | none | `GET /api/donations/mine` | `Donation.find({donor:req.user._id}).populate('campaign','title type district').sort({createdAt:-1})` | `{success, donations[]}` |
| F10 | Log out | none | `POST /api/auth/logout` (protected) | none | clears `jwt` cookie, `{success, message}` |
| F11 | Manage profile & settings | — | — | — | **⚠ gap** — `DonorProfile.jsx` is a static mock page; no `PATCH /api/users/me` (or equivalent) exists yet |

## Organisation (F12–F26)

| # | Feature | User sends | API call | Database | Returns |
|---|---|---|---|---|---|
| F12 | Register organisation | `{ orgName, registrationNo, contactPerson, email, password, role:"organisation" }` (the "upload registration docs" field in the UI is decorative — not actually submitted; no upload route is wired) | `POST /api/auth/register` | `User.create({..., verificationStatus:"pending", isVerified:false})` | `{success, token, user}` |
| F13 | Log in | `{ email, password }` | `POST /api/auth/login` | same as F02 | `{success, token, user}` |
| F14 | Operations dashboard | none | `GET /api/campaigns/org/mine` + `GET /api/shortages/org/mine` | `Campaign.find({organisation:req.user._id})`; `Shortage.find({organisation:req.user._id})` | campaigns[], shortages[] — stats (funds received, active/pending counts, donors, critical shortages) computed client-side |
| F15 | Create a campaign | `{ title, description, location, district, type, targetAmount, deadline, needTypes }` | `POST /api/campaigns` | `Campaign.create({..., organisation:req.user._id, status:"pending", trackingStages:[5 default stages]})` | `{success, campaign}` (201). **⚠ gap** — `CreateCampaign.jsx` currently just `setTimeout`s and never calls this endpoint |
| F16 | View & manage campaigns | none | `GET /api/campaigns/org/mine` | `Campaign.find({organisation:req.user._id}).sort({createdAt:-1})` | campaigns[]. **⚠ gap** — `MyCampaigns.jsx` renders a hardcoded array instead |
| F17 | Close a campaign | `{ status:"closed" }` | `PATCH /api/campaigns/:id/status` | `Campaign.findByIdAndUpdate(id, {status})` | updated campaign. **Design note:** this route is currently `authorize("admin")`-only — an organisation cannot close its own campaign today without admin action |
| F18 | Log fund usage | `{ text, zone, amount }` | `POST /api/campaigns/:id/fund-usage` | `Campaign.findOneAndUpdate({_id, organisation:req.user._id}, {$push:{fundUsage:{text,zone,amount,date}}})` | `{success, fundUsage[]}` |
| F19 | View donors for a campaign | `:id` in path | `GET /api/donations/campaign/:id` | `Campaign.findOne({_id, organisation:req.user._id})` (ownership check) → `Donation.find({campaign:id}).populate('donor','name email')` | `{success, donations[]}` or 404 if not the owning org |
| F20 | View all incoming donations | none | `GET /api/donations/org/incoming` | `Donation.find({organisation:req.user._id}).populate('donor','name email').populate('campaign','title')` | donations[]. **⚠ gap** — `IncomingDonations.jsx` is mock |
| F21 | Report an item shortage | `{ item, type, zone, haveQuantity, needQuantity }` | `POST /api/shortages` | `Shortage.create({..., organisation:req.user._id})` | `{success, shortage}`. **⚠ gap** — `ShortageReports.jsx` is mock (endpoint works, page isn't wired) |
| F22 | Update a shortage report | partial fields, e.g. `{ haveQuantity }` | `PATCH /api/shortages/:id` | `Shortage.findOneAndUpdate({_id, organisation:req.user._id}, req.body)` | `{success, shortage}` or 404 |
| F23 | Delete a shortage report | `:id` in path | `DELETE /api/shortages/:id` | `Shortage.findOneAndDelete({_id, organisation:req.user._id})` | `{success}` or 404 |
| F24 | Relief centres directory | — | — | — | **⚠ not implemented** — `ReliefCentres.jsx` and the centre list in `DonateModal.jsx` are fully static; no `ReliefCentre` model/collection exists |
| F25 | Assign & manage volunteer tasks | `{ title, skill, location, scheduledTime, notes, campaignId, volunteerId }` | `POST /api/tasks`, `GET /api/tasks/org/mine` | `Task.create({..., organisation:req.user._id})`; `Task.find({organisation:req.user._id}).populate('volunteer','name email skills').populate('campaign','title')` | task / tasks[]. **⚠ gap** — `OrgVolunteers.jsx` is mock |
| F26 | Post field updates & photos | — | — | — | **⚠ not implemented** — `UpdatesPhotos.jsx` is static; would need a new model plus Cloudinary/Multer wiring (both installed, neither connected) |

## Volunteer (F27–F30)

| # | Feature | User sends | API call | Database | Returns |
|---|---|---|---|---|---|
| F27 | Register as volunteer | `{ name, email, password, role:"volunteer", district, skills[], availability[] }` | `POST /api/auth/register` | `User.create({..., district, skills, availability})` | `{success, token, user}` |
| F28 | Log in | `{ email, password }` | `POST /api/auth/login` | same as F02 | `{success, token, user}` |
| F29 | View & check in to tasks | none (GET); check-in sends only auth | `GET /api/tasks/vol/mine`, `PATCH /api/tasks/:id/checkin` | `Task.find({volunteer:req.user._id}).populate('campaign','title district').populate('organisation','orgName')`; `Task.findOneAndUpdate({_id, volunteer:req.user._id}, {checkedIn:true, status:"Checked in"})` | tasks[] / updated task. **⚠ gap** — `VolTasks.jsx`/`VolDashboard.jsx` currently render mock data (backend is ready) |
| F30 | Complete a task & log hours | `{ hoursLogged }` | `PATCH /api/tasks/:id/complete` | `Task.findOneAndUpdate({_id, $or:[{volunteer:req.user._id},{organisation:req.user._id}]}, {status:"Completed", hoursLogged})` | `{success, task}` or 404. *(This ownership filter was added to fix a real bug found this session — previously any volunteer or org could complete any task by ID.)* |

## Admin (F31–F40)

| # | Feature | User sends | API call | Database | Returns |
|---|---|---|---|---|---|
| F31 | Log in | `{ email, password }` | `POST /api/auth/login` | same as F02 | `{success, token, user}`. **Security note:** admin registration goes through the same `POST /api/auth/register` with `role:"admin"` and an `accessCode` field that is **stored but never validated** server-side against any real HQ code — this is a gap, not a real gate |
| F32 | Platform analytics dashboard | none | `GET /api/admin/dashboard` | `User.countDocuments({role:{$ne:"admin"}})`; `Campaign.countDocuments()`; `User.countDocuments({role:"organisation",verificationStatus:"pending"})`; `Donation.find({type:"Cash"})` (summed in JS) | `{success, stats:{totalUsers,totalCampaigns,pendingOrgs,totalRaised}}`. **⚠ gap** — `AdminDashboard.jsx` currently renders its own separate mock chart/stat data instead of calling this |
| F33 | View pending org verifications | none | `GET /api/admin/orgs/pending` | `User.find({role:"organisation", verificationStatus:"pending"}).select('-password')` | orgs[]. **⚠ gap** — `VerifyOrgs.jsx` is mock |
| F34 | Approve/reject an organisation | `{ action:"approve"\|"reject" }` | `PATCH /api/admin/orgs/:id/verify` | `User.findByIdAndUpdate(id, {verificationStatus, isVerified})` | updated org |
| F35 | View pending campaign approvals | none | `GET /api/campaigns/admin/pending` | `Campaign.find({status:"pending"}).populate('organisation','orgName isVerified registrationNo')` | campaigns[]. **⚠ gap** — `ApproveCampaigns.jsx` is mock |
| F36 | Approve/reject/update campaign status | `{ status:"active"\|"urgent"\|"closed"\|"pending" }` | `PATCH /api/campaigns/:id/status` | `Campaign.findByIdAndUpdate(id, {status})` | updated campaign |
| F37 | Manage users (view / activate / deactivate) | none (GET); toggle sends only auth | `GET /api/admin/users`, `PATCH /api/admin/users/:id/toggle` | `User.find({role:{$ne:"admin"}}).select('-password')`; toggle: `user.isActive = !user.isActive; user.save()` | users[] / `{isActive}`. **⚠ gap** — `ManageUsers.jsx` is mock |
| F38 | Fraud alerts | — | — | — | **⚠ not implemented** — `FraudAlerts.jsx` is static; no fraud-detection model, rule, or route exists |
| F39 | Disaster map | none | `GET /api/admin/map/data` | `Campaign.aggregate([{$match:{status:{$in:["active","urgent"]}}}, {$group:{_id:"$district", campaigns:{$sum:1}, urgentCount:{$sum:{$cond:[{$eq:["$status","urgent"]},1,0]}}, raised:{$sum:"$raisedAmount"}, target:{$sum:"$targetAmount"}, types:{$addToSet:"$type"}}}])` | `{success, data:[{_id:district, campaigns, urgentCount, raised, target, types}]}` — frontend then geocodes each district name via the **Google Geocoding API** (cached client-side per session) and renders coloured markers on **Google Maps JavaScript API**. *(One of the few admin features fully wired end-to-end, built this session.)* |
| F40 | Reports & analytics summary | none | `GET /api/admin/reports/summary` | Three parallel aggregates on **campaigns**/**donations**: campaigns-by-district (`$group` by district, `$sum` raisedAmount), donations-by-type (`$group` by type, `$sum` amount), monthly donations (`$match type:"Cash"`, `$group` by year/month, `$limit 12`) | `{success, campaignsByDistrict, donationsByType, monthlyDonations}`. **⚠ gap** — `Reports.jsx` is mock |

---

## Known gaps (not wired, despite being installed/listed elsewhere)

| Item | Status |
|---|---|
| Stripe / PayPal SDKs | UI shows them as payment method choices; no `stripe`/`paypal` npm packages are installed and no webhook handler exists. Cash donations are recorded directly via `POST /api/donations` with no real payment processing. |
| Nodemailer | Installed in `Backend/package.json`; never imported or called anywhere in the codebase. No emails are sent (confirmation, verification, notifications). |
| Multer / Cloudinary | Both installed; no upload middleware or route uses them. Every "upload a document/photo" control in the UI (org verification docs, campaign cover photo, updates & photos) is decorative. |
| Leaflet / react-leaflet | Installed; unused. The Disaster Map (F39) uses the Google Maps JavaScript API + Geocoding API instead. |
| Relief centres, fraud alerts, notifications, audit log | No backend model or collection exists for any of these; the corresponding pages are entirely static mock UI. |

This table exists so the report accurately distinguishes *"the API is real and this page just needs wiring"* (majority of the ⚠ gaps above) from *"this feature doesn't exist in the backend at all yet"* (relief centres, fraud alerts, updates/photos, notifications, audit log).

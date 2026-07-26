import Donation from "../model/Donation.js";
import Campaign from "../model/Campaign.js";
import serverError from "../utils/serverError.js";
import { createPaypalOrder as createOrderWithPaypal, capturePaypalOrder } from "../services/paypalService.js";
import { createStripePaymentIntent, retrieveStripePaymentIntent } from "../services/stripeService.js";
import { lkrToUsd } from "../utils/currency.js";

// POST /api/donations  — donor only
export const createDonation = async (req, res) => {
  try {
    const { campaignId, type, amount, paymentMethod, depositReference, isAnonymous } = req.body;

    if (type === "Cash" && !(Number(amount) > 0)) {
      return res.status(400).json({ success: false, message: "Amount must be greater than zero" });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });

    // Bank deposits need the org to confirm the money actually arrived, and
    // in-kind items need the org to confirm they were actually received —
    // both start Pending. Stripe/paypal/local cash stay instantly confirmed
    // (they aren't wired to a real gateway yet, so there's nothing to await).
    const isBankDeposit = type === "Cash" && (paymentMethod === "bank_deposit" || paymentMethod === "online_bank_transfer");
    const needsConfirmation = isBankDeposit || type !== "Cash";

    const donation = await Donation.create({
      donor: req.user._id,
      campaign: campaignId,
      organisation: campaign.organisation,
      type,
      amount: type === "Cash" ? Number(amount) : 0,
      paymentMethod: type === "Cash" ? paymentMethod : undefined,
      depositReference: isBankDeposit ? depositReference : undefined,
      status: needsConfirmation ? "Pending" : "Confirmed",
      isAnonymous: !!isAnonymous,
    });

    if (type === "Cash" && !isBankDeposit) {
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { raisedAmount: Number(amount), donorCount: 1 },
      });
    }

    const populated = await Donation.findById(donation._id).populate("campaign", "title");
    res.status(201).json({ success: true, donation: populated });
  } catch (err) {
    serverError(res, err);
  }
};

// POST /api/donations/paypal/create-order  — donor only
// Creates the Donation as Pending up front, keyed to the PayPal order id, so
// capture-order below can trust that id instead of re-trusting client input
// for which campaign/amount to credit.
export const createPaypalDonationOrder = async (req, res) => {
  try {
    const { campaignId, amount, isAnonymous } = req.body;
    if (!(Number(amount) > 0)) {
      return res.status(400).json({ success: false, message: "Amount must be greater than zero" });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });

    const order = await createOrderWithPaypal(lkrToUsd(Number(amount)));

    await Donation.create({
      donor: req.user._id,
      campaign: campaignId,
      organisation: campaign.organisation,
      type: "Cash",
      amount: Number(amount),
      paymentMethod: "paypal",
      status: "Pending",
      isAnonymous: !!isAnonymous,
      paypalOrderId: order.id,
    });

    res.status(201).json({ success: true, orderId: order.id });
  } catch (err) {
    serverError(res, err);
  }
};

// POST /api/donations/paypal/capture-order  — donor only
export const capturePaypalDonationOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const pending = await Donation.findOne({ paypalOrderId: orderId, donor: req.user._id, status: "Pending" });
    if (!pending) return res.status(404).json({ success: false, message: "No matching pending PayPal donation found" });

    const capture = await capturePaypalOrder(orderId);
    if (capture.status !== "COMPLETED") {
      await Donation.deleteOne({ _id: pending._id });
      return res.status(400).json({ success: false, message: "PayPal payment was not completed" });
    }

    pending.status = "Confirmed";
    await pending.save();
    await Campaign.findByIdAndUpdate(pending.campaign, {
      $inc: { raisedAmount: pending.amount, donorCount: 1 },
    });

    const populated = await Donation.findById(pending._id).populate("campaign", "title");
    res.json({ success: true, donation: populated });
  } catch (err) {
    serverError(res, err);
  }
};

// POST /api/donations/stripe/create-intent  — donor only
// Same pattern as the PayPal flow above: create the Pending Donation now,
// keyed to the PaymentIntent id, so confirm-intent below verifies against
// that id instead of re-trusting client-supplied campaign/amount.
export const createStripeDonationIntent = async (req, res) => {
  try {
    const { campaignId, amount, isAnonymous } = req.body;
    if (!(Number(amount) > 0)) {
      return res.status(400).json({ success: false, message: "Amount must be greater than zero" });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });

    const intent = await createStripePaymentIntent(lkrToUsd(Number(amount)));

    await Donation.create({
      donor: req.user._id,
      campaign: campaignId,
      organisation: campaign.organisation,
      type: "Cash",
      amount: Number(amount),
      paymentMethod: "stripe",
      status: "Pending",
      isAnonymous: !!isAnonymous,
      stripePaymentIntentId: intent.id,
    });

    res.status(201).json({ success: true, clientSecret: intent.client_secret });
  } catch (err) {
    serverError(res, err);
  }
};

// POST /api/donations/stripe/confirm-intent  — donor only
export const confirmStripeDonationIntent = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    const pending = await Donation.findOne({ stripePaymentIntentId: paymentIntentId, donor: req.user._id, status: "Pending" });
    if (!pending) return res.status(404).json({ success: false, message: "No matching pending Stripe donation found" });

    const intent = await retrieveStripePaymentIntent(paymentIntentId);
    if (intent.status !== "succeeded") {
      await Donation.deleteOne({ _id: pending._id });
      return res.status(400).json({ success: false, message: "Stripe payment was not completed" });
    }

    pending.status = "Confirmed";
    await pending.save();
    await Campaign.findByIdAndUpdate(pending.campaign, {
      $inc: { raisedAmount: pending.amount, donorCount: 1 },
    });

    const populated = await Donation.findById(pending._id).populate("campaign", "title");
    res.json({ success: true, donation: populated });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/donations/:id/confirm  — org only (bank deposits and in-kind receipts)
export const confirmDonation = async (req, res) => {
  try {
    // Atomically flip Pending -> Confirmed/Delivered so two concurrent
    // confirm requests for the same donation can't both pass the check and
    // double-credit the campaign below.
    const existing = await Donation.findOne({ _id: req.params.id, organisation: req.user._id });
    if (!existing) return res.status(404).json({ success: false, message: "Donation not found" });

    const nextStatus = existing.type === "Cash" ? "Confirmed" : "Delivered";
    const donation = await Donation.findOneAndUpdate(
      { _id: req.params.id, organisation: req.user._id, status: "Pending" },
      { status: nextStatus },
      { new: true }
    );
    if (!donation) {
      return res.status(400).json({ success: false, message: "Donation is not pending confirmation" });
    }

    if (donation.type === "Cash") {
      await Campaign.findByIdAndUpdate(donation.campaign, {
        $inc: { raisedAmount: donation.amount, donorCount: 1 },
      });
    }

    res.json({ success: true, donation });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/donations/mine  — donor only
export const getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user._id })
      .populate("campaign", "title type district")
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/donations/campaign/:id  — org only
export const getCampaignDonations = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ _id: req.params.id, organisation: req.user._id });
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });

    const donations = await Donation.find({ campaign: req.params.id })
      .populate("donor", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/donations/org/incoming  — org only
export const getIncomingDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ organisation: req.user._id })
      .populate("donor", "name email")
      .populate("campaign", "title")
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/donations/admin/all  — admin only
export const getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate("donor", "name email")
      .populate("campaign", "title")
      .populate("organisation", "orgName")
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    serverError(res, err);
  }
};

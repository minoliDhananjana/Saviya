import Donation from "../model/Donation.js";
import Campaign from "../model/Campaign.js";
import serverError from "../utils/serverError.js";
import { createPaypalOrder as createOrderWithPaypal, capturePaypalOrder } from "../services/paypalService.js";
import { createStripePaymentIntent, retrieveStripePaymentIntent } from "../services/stripeService.js";
import { lkrToUsd } from "../utils/currency.js";
import mongoose from "mongoose";
import User from "../model/User.js";

const isOpenCampaign = (campaign) => ["active", "urgent"].includes(campaign.status);
const amountMatches = (actual, expected) => Math.abs(Number(actual) - Number(expected)) < 0.01;

export const getPaymentConfig = (_req, res) => {
  res.json({
    success: true,
    paypalClientId: process.env.PAYPAL_CLIENT_ID || null,
    stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY || null,
  });
};

const creditPendingDonation = async (filter, nextStatus = "Confirmed") => {
  const session = await mongoose.startSession();
  let donation = null;
  try {
    await session.withTransaction(async () => {
      donation = await Donation.findOneAndUpdate(
        { ...filter, status: "Pending", creditedAt: { $exists: false } },
        { status: nextStatus, creditedAt: new Date() },
        { new: true, session }
      );
      if (donation?.type === "Cash") {
        await Campaign.updateOne(
          { _id: donation.campaign },
          { $inc: { raisedAmount: donation.amount, donorCount: 1 } },
          { session }
        );
      }
    });
    return donation;
  } finally {
    await session.endSession();
  }
};

// POST /api/donations  — donor only
export const createDonation = async (req, res) => {
  try {
    const { campaignId, type, amount, paymentMethod, depositReference, isAnonymous, delivery } = req.body;

    if (type === "Cash" && !(Number(amount) > 0)) {
      return res.status(400).json({ success: false, message: "Amount must be greater than zero" });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });
    if (!isOpenCampaign(campaign)) {
      return res.status(400).json({ success: false, message: "This campaign is not accepting donations" });
    }

    const allowedTypes = ["Cash", "Food", "Medicine", "Clothes"];
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid donation type" });
    }

    if (type !== "Cash") {
      if (!delivery || !["dropoff", "pickup"].includes(delivery.method)) {
        return res.status(400).json({ success: false, message: "Select a delivery method" });
      }
      if (delivery.method === "dropoff") {
        const centre = await User.exists({ _id: delivery.centreId, role: "organisation", isActive: true, isVerified: true });
        if (!centre) return res.status(400).json({ success: false, message: "Select a valid relief centre" });
      }
      if (delivery.method === "pickup" && !String(delivery.pickupAddress || "").trim()) {
        return res.status(400).json({ success: false, message: "Pickup address is required" });
      }
    }

    const bankMethods = ["bank_deposit", "online_bank_transfer"];
    if (type === "Cash" && !bankMethods.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: "Use the Stripe or PayPal endpoint for online payments" });
    }
    if (type === "Cash" && !String(depositReference || "").trim()) {
      return res.status(400).json({ success: false, message: "A bank deposit reference is required" });
    }

    // Bank deposits need the org to confirm the money actually arrived, and
    // in-kind items need the org to confirm they were actually received —
    // both start Pending. Stripe/paypal/local cash stay instantly confirmed
    // (they aren't wired to a real gateway yet, so there's nothing to await).
    const isBankDeposit = type === "Cash" && (paymentMethod === "bank_deposit" || paymentMethod === "online_bank_transfer");
    const donation = await Donation.create({
      donor: req.user._id,
      campaign: campaignId,
      organisation: campaign.organisation,
      type,
      amount: type === "Cash" ? Number(amount) : 0,
      paymentMethod: type === "Cash" ? paymentMethod : undefined,
      depositReference: isBankDeposit ? depositReference : undefined,
      status: "Pending",
      isAnonymous: !!isAnonymous,
      delivery: type === "Cash" ? undefined : {
        method: delivery.method,
        centre: delivery.method === "dropoff" ? delivery.centreId : undefined,
        pickupAddress: delivery.method === "pickup" ? delivery.pickupAddress : undefined,
        pickupDate: delivery.method === "pickup" && delivery.pickupDate ? delivery.pickupDate : undefined,
        pickupTime: delivery.method === "pickup" ? delivery.pickupTime : undefined,
      },
    });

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
    if (!isOpenCampaign(campaign)) return res.status(400).json({ success: false, message: "This campaign is not accepting donations" });

    const amountUsd = lkrToUsd(Number(amount));
    const donationId = new mongoose.Types.ObjectId();
    const order = await createOrderWithPaypal(amountUsd, donationId.toString());

    await Donation.create({
      _id: donationId,
      donor: req.user._id,
      campaign: campaignId,
      organisation: campaign.organisation,
      type: "Cash",
      amount: Number(amount),
      paymentMethod: "paypal",
      status: "Pending",
      isAnonymous: !!isAnonymous,
      paypalOrderId: order.id,
      providerAmountUsd: amountUsd,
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

    const captureAmount = capture.purchase_units?.[0]?.payments?.captures?.[0]?.amount;
    if (!captureAmount || captureAmount.currency_code !== "USD" || !amountMatches(captureAmount.value, pending.providerAmountUsd)) {
      return res.status(400).json({ success: false, message: "PayPal payment amount did not match the donation" });
    }

    const credited = await creditPendingDonation({ _id: pending._id, donor: req.user._id });
    if (!credited) return res.status(409).json({ success: false, message: "Donation was already processed" });

    const populated = await Donation.findById(credited._id).populate("campaign", "title");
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
    if (!isOpenCampaign(campaign)) return res.status(400).json({ success: false, message: "This campaign is not accepting donations" });

    const amountUsd = lkrToUsd(Number(amount));
    const donationId = new mongoose.Types.ObjectId();
    const intent = await createStripePaymentIntent(amountUsd, { donationId: donationId.toString() });

    await Donation.create({
      _id: donationId,
      donor: req.user._id,
      campaign: campaignId,
      organisation: campaign.organisation,
      type: "Cash",
      amount: Number(amount),
      paymentMethod: "stripe",
      status: "Pending",
      isAnonymous: !!isAnonymous,
      stripePaymentIntentId: intent.id,
      providerAmountUsd: amountUsd,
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

    if (intent.currency !== "usd" || !amountMatches(intent.amount_received / 100, pending.providerAmountUsd)) {
      return res.status(400).json({ success: false, message: "Stripe payment amount did not match the donation" });
    }

    const credited = await creditPendingDonation({ _id: pending._id, donor: req.user._id });
    if (!credited) return res.status(409).json({ success: false, message: "Donation was already processed" });

    const populated = await Donation.findById(credited._id).populate("campaign", "title");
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
    const donation = await creditPendingDonation(
      { _id: req.params.id, organisation: req.user._id },
      nextStatus
    );
    if (!donation) {
      return res.status(400).json({ success: false, message: "Donation is not pending confirmation" });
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

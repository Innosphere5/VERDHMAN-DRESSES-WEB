/**
 * Frontend-only Address & Pincode Service (SAMPLE DATA + localStorage)
 * Ready to swap with real backend endpoints (/user/addresses & pincode check).
 */

import { createSuccessResponse, createErrorResponse } from "./apiClient";
import {
  APPROVED_BATHINDA_PINCODES,
  FIXED_DELIVERY_CITY,
  FIXED_DELIVERY_STATE,
  SAMPLE_SAVED_ADDRESSES,
} from "@/data/addresses";

const ADDRESSES_KEY = "vardhman-addresses-v1";
const SELECTED_ADDRESS_KEY = "vardhman-selected-address-v1";
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readStoredAddresses() {
  if (typeof window === "undefined") return SAMPLE_SAVED_ADDRESSES;
  try {
    const raw = localStorage.getItem(ADDRESSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    return SAMPLE_SAVED_ADDRESSES;
  } catch {
    return SAMPLE_SAVED_ADDRESSES;
  }
}

function writeStoredAddresses(list) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

export function isApprovedBathindaPincode(pincode) {
  const clean = String(pincode || "").trim();
  return APPROVED_BATHINDA_PINCODES.includes(clean);
}

export function validateAddressFields(values) {
  const errors = {};
  const fullName = String(values.fullName || "").trim();
  const mobile = String(values.mobile || "").trim();
  const houseNo = String(values.houseNo || "").trim();
  const streetArea = String(values.streetArea || "").trim();
  const landmark = String(values.landmark || "").trim();
  const pincode = String(values.pincode || "").trim();

  if (fullName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  if (!/^[6-9]\d{9}$/.test(mobile)) {
    errors.mobile = "Enter a valid 10-digit mobile number starting with 6 to 9.";
  }

  if (!houseNo) {
    errors.houseNo = "House or flat number cannot be blank.";
  }

  if (!streetArea) {
    errors.streetArea = "Street and area cannot be blank.";
  }

  if (landmark.length > 80) {
    errors.landmark = "Landmark must be 80 characters or fewer.";
  }

  if (!/^\d{6}$/.test(pincode)) {
    errors.pincode = "Enter a valid 6-digit pincode.";
  } else if (!isApprovedBathindaPincode(pincode)) {
    errors.pincode = "Sorry, we currently deliver only in Bathinda.";
  }

  return errors;
}

export const addressService = {
  async getAddresses() {
    await delay(220);
    return createSuccessResponse(readStoredAddresses());
  },

  async checkPincode(pincode) {
    await delay(120);
    const allowed = isApprovedBathindaPincode(pincode);
    return createSuccessResponse({
      pincode: String(pincode || "").trim(),
      allowed,
      message: allowed
        ? "Delivery available in Bathinda."
        : "Sorry, we currently deliver only in Bathinda.",
    });
  },

  async saveAddress(input) {
    await delay(420);
    const fieldErrors = validateAddressFields(input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        ...createErrorResponse("Please fix the highlighted address fields.", 400, "VALIDATION_ERROR"),
        fieldErrors,
      };
    }

    const normalized = {
      id: input.id || `addr-${Date.now()}`,
      fullName: String(input.fullName).trim(),
      mobile: String(input.mobile).trim(),
      houseNo: String(input.houseNo).trim(),
      streetArea: String(input.streetArea).trim(),
      landmark: String(input.landmark || "").trim(),
      city: FIXED_DELIVERY_CITY,
      state: FIXED_DELIVERY_STATE,
      pincode: String(input.pincode).trim(),
      isDefault: Boolean(input.isDefault),
    };

    const existing = readStoredAddresses();
    const index = existing.findIndex((a) => a.id === normalized.id);
    const updated =
      index >= 0
        ? existing.map((a, i) => (i === index ? normalized : a))
        : [normalized, ...existing];

    writeStoredAddresses(updated);
    return createSuccessResponse({ address: normalized, addresses: updated });
  },

  getSelectedAddressId() {
    if (typeof window === "undefined") return SAMPLE_SAVED_ADDRESSES[0]?.id || null;
    try {
      return localStorage.getItem(SELECTED_ADDRESS_KEY) || SAMPLE_SAVED_ADDRESSES[0]?.id || null;
    } catch {
      return SAMPLE_SAVED_ADDRESSES[0]?.id || null;
    }
  },

  setSelectedAddress(address) {
    if (typeof window === "undefined" || !address) return;
    try {
      localStorage.setItem(SELECTED_ADDRESS_KEY, address.id);
      localStorage.setItem("vardhman-selected-address-data-v1", JSON.stringify(address));
    } catch {
      // Ignore storage errors
    }
  },

  getSelectedAddressData() {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem("vardhman-selected-address-data-v1");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
};

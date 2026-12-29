"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Truck,
  MapPin,
  CreditCard,
  Phone,
  Mail,
  Package,
  Ban,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import MockSignInCard from "@/components/auth/MockSignInCard";
import { useAuth } from "@/context/AuthContext";
import { getOrderById } from "@/data/orders";
import { shopConfig } from "@/lib/shopConfig";
import {
  startOrderTrackSweep,
  attachSweepVisibility,
  VERTICAL_BEAM_STYLE,
} from "@/lib/orderSweep";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

function getStatusVariant(status) {
  if (status === "delivered") return "success";
  if (status === "cancelled" || status === "rejected") return "neutral";
  if (status === "out-for-delivery") return "danger";
  return "warning";
}

function renderStatusIcon(status) {
  if (status === "delivered") {
    return <CheckCircle2 size={13} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (status === "cancelled" || status === "rejected") {
    return <Ban size={13} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (status === "out-for-delivery" || status === "shipped") {
    return <Truck size={13} strokeWidth={2.2} aria-hidden="true" />;
  }
  return <Clock size={13} strokeWidth={2.2} aria-hidden="true" />;
}

export default function OrderDetailClient({ orderId }) {
  const { isSignedIn, isHydrated } = useAuth();
  const order = getOrderById(orderId);
  const verticalTrackRef = useRef(null);
  const verticalBeamRefs = useRef([]);

  const isCancelledOrRejected = Boolean(
    order && (order.status === "cancelled" || order.status === "rejected")
  );
  const completedVerticalSegments =
    order && !isCancelledOrRejected
      ? order.timeline.reduce((count, step, idx) => {
          const isLast = idx === order.timeline.length - 1;
          if (!isLast && step.completed && order.timeline[idx + 1]?.completed) {
            return count + 1;
          }
          return count;
        }, 0)
      : 0;

  useEffect(() => {
    if (!isHydrated || !isSignedIn || !order || typeof window === "undefined") return;
    if (window.location.hash === "#tracking") {
      const target = document.getElementById("tracking");
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [isHydrated, isSignedIn, order, orderId]);

  useEffect(() => {
    if (!isHydrated || !isSignedIn || completedVerticalSegments <= 0) return;
    const elements = verticalBeamRefs.current
      .slice(0, completedVerticalSegments)
      .filter(Boolean);
    const animations = startOrderTrackSweep(elements, { direction: "vertical" });
    const detachVisibility = attachSweepVisibility(
      animations,
      verticalTrackRef.current
    );
    return () => {
      detachVisibility();
      animations.forEach((anim) => anim.cancel());
    };
  }, [isHydrated, isSignedIn, completedVerticalSegments, orderId]);

  if (!isHydrated) {
    return (
      <div className="mx-auto w-full max-w-[1000px] px-4 md:px-6 py-10 md:py-16 min-h-[50vh]" />
    );
  }

  if (!isSignedIn) {
    return (
      <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6 lg:px-10 py-10 md:py-16">
        <MockSignInCard
          title="Sign in to view your orders"
          subtitle="Track your uniform orders, delivery status, and receipts."
        />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-[720px] px-4 md:px-6 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-tile border border-line text-muted mx-auto flex items-center justify-center">
          <Package size={28} strokeWidth={1.6} aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-ink tracking-tight">
          Order not found
        </h1>
        <p className="text-sm text-muted max-w-sm mx-auto">
          We could not find an order matching{" "}
          <span className="font-bold text-ink font-tabular">#{orderId}</span>.
          Please check your Orders list.
        </p>
        <div className="pt-2">
          <Link
            href="/orders"
            className="motion-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-btn bg-brand text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-dark shadow-soft"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 md:px-6 py-6 md:py-10 space-y-6 bg-paper text-ink">
      {/* Back to Orders */}
      <div>
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-ink transition"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Orders
        </Link>
      </div>

      {/* Header Card: Order Number, Placed Date & Current Status */}
      <section className="bg-surface border border-line rounded-card p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-ink font-tabular tracking-tight">
            Order #{order.id}
          </h1>
          <p className="text-xs sm:text-sm text-muted">
            Placed on {order.formattedDate}
          </p>
        </div>

        <Badge
          variant={getStatusVariant(order.status)}
          size="md"
          className="self-start sm:self-center"
        >
          {renderStatusIcon(order.status)}
          {order.statusLabel}
        </Badge>
      </section>

      {/* Tracking Section (or Cancelled / Rejected Notice) */}
      <section
        id="tracking"
        className="scroll-mt-24 bg-surface border border-line rounded-card p-5 sm:p-6 shadow-soft space-y-4"
        aria-labelledby="order-tracking-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <h2
            id="order-tracking-heading"
            className="text-base font-bold text-ink flex items-center gap-2"
          >
            {isCancelledOrRejected ? (
              <AlertCircle size={18} className="text-brand" aria-hidden="true" />
            ) : (
              <Truck size={18} className="text-brand" aria-hidden="true" />
            )}
            {isCancelledOrRejected ? "Cancellation & Refund" : "Order Tracking"}
          </h2>

          {!isCancelledOrRejected && order.tracking?.eta && (
            <span className="text-xs font-semibold text-brand">
              {order.tracking.eta}
            </span>
          )}
        </div>

        {isCancelledOrRejected ? (
          <div className="space-y-3 text-sm text-body">
            <div className="bg-tile border border-line rounded-btn p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                Reason
              </p>
              <p className="font-semibold text-ink">
                {order.cancellationReason || order.note || "Order was cancelled."}
              </p>
            </div>
            <div className="bg-brand-tint/40 border border-brand-line rounded-btn p-4 flex items-start gap-2.5">
              <RotateCcw
                size={16}
                className="text-brand shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="text-xs font-bold uppercase tracking-wider text-brand">
                  Refund Note
                </p>
                <p className="text-xs sm:text-sm text-ink">
                  {order.refundNote ||
                    order.tracking?.eta ||
                    "If paid, refund will be processed to your original payment method."}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <ol
            ref={verticalTrackRef}
            className="space-y-0"
            aria-label="Order tracking timeline"
          >
            {order.timeline.map((step, idx) => {
              const isLast = idx === order.timeline.length - 1;
              return (
                <li key={step.key} className="flex gap-3.5 sm:gap-4">
                  {/* Connector & Marker */}
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center border-2 mt-0.5",
                        step.completed
                          ? step.isCurrent
                            ? "bg-surface border-brand text-brand ring-4 ring-brand-tint"
                            : "bg-brand border-brand text-white"
                          : "bg-surface border-line-strong text-muted"
                      )}
                    >
                      {step.completed ? (
                        step.isCurrent ? (
                          <span className="w-2 h-2 rounded-full bg-brand" />
                        ) : (
                          <CheckCircle2 size={13} strokeWidth={2.5} aria-hidden="true" />
                        )
                      ) : (
                        <Circle size={10} aria-hidden="true" />
                      )}
                    </div>
                    {!isLast && (
                      <div
                        className={cn(
                          "relative w-[4px] flex-1 min-h-[28px] overflow-hidden",
                          step.completed && order.timeline[idx + 1]?.completed
                            ? "bg-brand"
                            : "bg-line"
                        )}
                        aria-hidden="true"
                      >
                        {step.completed && order.timeline[idx + 1]?.completed && (
                          <span
                            ref={(el) => {
                              verticalBeamRefs.current[idx] = el;
                            }}
                            style={VERTICAL_BEAM_STYLE}
                            className="vsu-stepper-segment-beam-vertical"
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Step Content */}
                  <div className={cn("pb-5 min-w-0", isLast && "pb-1")}>
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={cn(
                          "text-sm font-bold",
                          step.isCurrent
                            ? "text-brand"
                            : step.completed
                            ? "text-ink"
                            : "text-muted"
                        )}
                      >
                        {step.label}
                      </p>
                      {step.isCurrent && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-pill bg-brand-tint text-brand border border-brand-line">
                          Current
                        </span>
                      )}
                    </div>
                    {step.completed ? (
                      <div className="mt-0.5 space-y-0.5 text-xs text-muted">
                        <p className="font-tabular">
                          {step.date}
                          {step.time ? ` · ${step.time}` : ""}
                        </p>
                        {step.location && <p>{step.location}</p>}
                      </div>
                    ) : (
                      <p className="mt-0.5 text-xs text-muted">Pending</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Items List */}
        <section className="lg:col-span-2 bg-surface border border-line rounded-card p-5 sm:p-6 shadow-soft space-y-4">
          <h2 className="text-base font-bold text-ink border-b border-line pb-3">
            Items in this order ({order.items.reduce((s, i) => s + i.qty, 0)})
          </h2>

          <ul className="divide-y divide-line">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId || item.name}-${idx}`}
                className="py-4 first:pt-1 last:pb-1 flex items-start gap-3.5 sm:gap-4"
              >
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-tile border border-line rounded-btn overflow-hidden shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover p-1"
                    sizes="80px"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="text-sm font-bold text-ink leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-xs text-muted">
                    {item.school || "Official Uniform"}
                  </p>
                  <p className="text-xs text-body font-tabular">
                    Size {item.size} · Qty {item.qty}
                  </p>
                  {item.note && (
                    <p className="text-[11px] font-semibold text-brand">
                      {item.note}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-ink font-tabular">
                    {formatPrice(item.price * item.qty)}
                  </p>
                  {item.qty > 1 && (
                    <p className="text-[11px] text-muted font-tabular">
                      {formatPrice(item.price)} each
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Right: Price Breakup, Address, Payment, Help */}
        <div className="space-y-4">
          {/* Price Breakup */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-soft space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted border-b border-line pb-2.5">
              Price Details
            </h2>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-muted">
                <span>Items Subtotal</span>
                <span className="text-ink font-medium font-tabular">
                  {formatPrice(order.itemsSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery</span>
                <span className="text-success font-bold font-tabular">
                  {order.deliveryCharge > 0
                    ? formatPrice(order.deliveryCharge)
                    : "FREE"}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex items-baseline justify-between">
              <span className="text-sm font-bold text-ink">Total</span>
              <span className="text-lg font-bold text-ink font-tabular">
                {formatPrice(order.total)}
              </span>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-soft space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <MapPin size={14} className="text-brand" aria-hidden="true" />
              Delivery Address
            </h2>
            <p className="text-sm font-bold text-ink">
              {order.address?.fullName || "Rohan Sharma"}
            </p>
            <p className="text-xs text-body leading-relaxed">
              {order.address?.line1}
              {order.address?.landmark ? `, ${order.address.landmark}` : ""}
              <br />
              {order.address?.city}, {order.address?.state} –{" "}
              {order.address?.pincode}
            </p>
            <p className="text-xs text-muted font-tabular">
              Phone: {order.address?.mobile || shopConfig.phone}
            </p>
          </section>

          {/* Payment */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-soft space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <CreditCard size={14} className="text-brand" aria-hidden="true" />
              Payment
            </h2>
            <p className="text-sm font-bold text-ink">
              {order.paymentMethod || "UPI"}
            </p>
            <p className="text-xs font-semibold text-success">
              {order.payment}
            </p>
          </section>

          {/* Help Contact (from shopConfig) */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-soft space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
              Need help with this order?
            </h2>
            <a
              href={shopConfig.phoneHref}
              className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink hover:text-brand font-tabular"
            >
              <Phone size={14} className="text-brand shrink-0" aria-hidden="true" />
              {shopConfig.phone}
            </a>
            <a
              href={`mailto:${shopConfig.email}`}
              className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink hover:text-brand"
            >
              <Mail size={14} className="text-brand shrink-0" aria-hidden="true" />
              {shopConfig.email}
            </a>
            <p className="text-[11px] text-muted">{shopConfig.hours}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

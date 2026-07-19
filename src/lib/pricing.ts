/**
 * Client-side fee estimate — a straight port of the web's pure fee engine
 * (fikarnot/src/lib/pricing.ts). The server ALWAYS recomputes from the active
 * config at order creation; this exists only for the live preview.
 * All money is integer PKR.
 */

export type UrgencyTier = {
  key: string;
  labelEn: string;
  labelUr: string;
  multiplierPct: number;
};

export type PricingConfigBundle = {
  versionId: number;
  versionNo: number;
  baseFees: Record<string, number>;
  zoneCharges: Record<string, number>;
  urgencyTiers: UrgencyTier[];
  effort: { perBlockMinutes: number; perBlockCharge: number };
  handling: { percent: number; minAmount: number; capAmount: number };
};

export type FeeBreakdown = {
  baseFee: number;
  zoneCharge: number;
  effortCharge: number;
  urgencyMultiplierPct: number;
  urgencySubtotal: number;
  handlingFee: number;
  discountAmount: number;
  serviceFeeTotal: number;
};

export function estimateFee(
  bundle: PricingConfigBundle,
  args: {
    serviceId: number;
    zoneId: number | null;
    urgencyKey: string;
    goodsValue?: number | null;
    serviceHasGoodsValue: boolean;
    extraMinutes?: number;
  },
): FeeBreakdown | null {
  const baseFee = bundle.baseFees[String(args.serviceId)];
  if (baseFee === undefined) return null;
  const tier = bundle.urgencyTiers.find((t) => t.key === args.urgencyKey);
  if (!tier) return null;

  const zoneCharge =
    args.zoneId != null ? (bundle.zoneCharges[String(args.zoneId)] ?? 0) : 0;

  const extraMinutes = args.extraMinutes ?? 0;
  const blocks =
    bundle.effort.perBlockMinutes > 0
      ? Math.ceil(extraMinutes / bundle.effort.perBlockMinutes)
      : 0;
  const effortCharge = blocks * bundle.effort.perBlockCharge;

  const subtotal = baseFee + zoneCharge + effortCharge;
  const pct = Math.max(100, Math.trunc(tier.multiplierPct)); // same clamp as web engine
  const urgencySubtotal = Math.round((subtotal * pct) / 100);

  let handlingFee = 0;
  if (args.serviceHasGoodsValue && args.goodsValue && args.goodsValue > 0) {
    handlingFee = Math.round((args.goodsValue * bundle.handling.percent) / 100);
    handlingFee = Math.max(handlingFee, bundle.handling.minAmount);
    handlingFee = Math.min(handlingFee, bundle.handling.capAmount);
  }

  const serviceFeeTotal = urgencySubtotal + handlingFee;

  return {
    baseFee,
    zoneCharge,
    effortCharge,
    urgencyMultiplierPct: pct,
    urgencySubtotal,
    handlingFee,
    discountAmount: 0,
    serviceFeeTotal,
  };
}

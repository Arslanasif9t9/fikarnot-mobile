import { api } from '@/lib/api';

/** Redeem a promo code → grants a service-fee discount on the account.
 *  Throws ApiError with codes: invalidPromo | promoExpired | promoExhausted |
 *  promoAlreadyUsed. */
export function redeemPromo(code: string) {
  return api<{ ok: true; amount: number }>('/promo/redeem', {
    method: 'POST',
    body: { code },
  });
}

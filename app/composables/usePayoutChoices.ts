import type { Currency, KesMethod, PayoutAccountDraft, PayoutFrequency } from './useRegistration'
import type { OnboardingOptions, SubmitPayout } from '#shared/types/vendor-api'

/** Payout choices the API offers (currencies, KES methods, how often), for sign-up and "Add a shop". */
export function usePayoutChoices(options: MaybeRefOrGetter<OnboardingOptions | null | undefined>) {
  const offered = computed(() => toValue(options)?.payoutOptions ?? [])
  const currencies = computed(() => CURRENCIES.map(c => c.code).filter(code => offered.value.some(o => o.currency === code)))
  const kesMethods = computed(() => offered.value
    .filter(o => o.currency === 'KES' && (o.method === 'mpesa' || o.method === 'bank'))
    .map(o => o.method as KesMethod))
  /** "How often?" choices, with our titles and descriptions. */
  const frequencies = computed(() => (toValue(options)?.payoutFrequencies ?? []).map(value =>
    PAYOUT_FREQUENCIES.find(f => f.value === value)
    ?? { value: value as PayoutFrequency, title: value.charAt(0).toUpperCase() + value.slice(1), description: '', tag: undefined },
  ))
  return { currencies, kesMethods, frequencies }
}

/** A payout account as the API takes it (sign-up submit and new shops). */
export function toPayoutBody(p: PayoutAccountDraft, frequency: PayoutFrequency): SubmitPayout {
  if (p.currency === 'KES' && p.kesMethod === 'mpesa') {
    return { currency: 'KES', method: 'mpesa', frequency, phone: kenyanMobileE164(p.mpesaPhone) }
  }
  const bank = p.currency === 'NGN' ? p.nigerianBank : p.kenyanBank
  return {
    currency: p.currency satisfies Currency,
    method: 'bank',
    frequency,
    bankName: bank.bank,
    accountName: bank.accountName.trim(),
    accountNumber: digitsOnly(bank.accountNumber),
  }
}

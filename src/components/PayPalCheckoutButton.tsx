import { useEffect, useRef, useState, useCallback } from 'react';

export type CheckoutLang = 'ar' | 'en' | 'fr' | 'de';

export type PayPalOrderDetails = {
  paypalOrderId: string;
  payerEmail?: string;
  status?: string;
};

export type PayPalButtonLabels = {
  missingClientId: string;
  loading: string;
  capturing: string;
  captureFailed: string;
  sdkLoadFailed: string;
  retry: string;
};

type PayPalCheckoutButtonProps = {
  totalCents: number;
  currency?: string;
  lang?: CheckoutLang;
  labels?: Partial<PayPalButtonLabels>;
  disabled?: boolean;
  onSuccess: (details: PayPalOrderDetails) => void;
  onError?: (message: string) => void;
};

type PayPalButtonsInstance = {
  render: (container: HTMLElement) => Promise<void>;
  close?: () => Promise<void>;
};

type PayPalNamespace = {
  Buttons: (config: {
    style?: {
      layout?: 'vertical' | 'horizontal';
      color?: 'gold' | 'blue' | 'silver' | 'white' | 'black';
      shape?: 'rect' | 'pill';
      label?: 'paypal' | 'checkout' | 'buynow' | 'pay';
    };
    createOrder: (
      _data: unknown,
      actions: {
        order: {
          create: (payload: {
            purchase_units: Array<{
              amount: { currency_code: string; value: string };
            }>;
          }) => Promise<string>;
        };
      }
    ) => Promise<string>;
    onApprove: (
      _data: { orderID?: string },
      actions: {
        order: {
          capture: () => Promise<{
            id?: string;
            status?: string;
            payer?: { email_address?: string };
          }>;
        };
      }
    ) => Promise<void>;
    onError?: (err: unknown) => void;
  }) => PayPalButtonsInstance;
};

declare global {
  interface Window {
    paypal?: PayPalNamespace;
  }
}

const LOCALE_BY_LANG: Record<CheckoutLang, string> = {
  ar: 'ar_EG',
  en: 'en_US',
  fr: 'fr_FR',
  de: 'de_DE',
};

const DEFAULT_LABELS_BY_LANG: Record<CheckoutLang, PayPalButtonLabels> = {
  ar: {
    missingClientId: 'أضف VITE_PAYPAL_CLIENT_ID في ملف البيئة لتفعيل زر PayPal.',
    loading: 'جاري تحميل PayPal...',
    capturing: 'جاري تأكيد الدفع...',
    captureFailed: 'تعذر إتمام الدفع عبر PayPal.',
    sdkLoadFailed: 'فشل تحميل سكربت PayPal.',
    retry: 'إعادة المحاولة',
  },
  en: {
    missingClientId: 'Add VITE_PAYPAL_CLIENT_ID to your environment to enable PayPal.',
    loading: 'Loading PayPal...',
    capturing: 'Confirming payment...',
    captureFailed: 'Unable to complete PayPal checkout.',
    sdkLoadFailed: 'Failed to load PayPal SDK.',
    retry: 'Retry',
  },
  fr: {
    missingClientId: 'Ajoutez VITE_PAYPAL_CLIENT_ID dans votre environnement pour activer PayPal.',
    loading: 'Chargement de PayPal...',
    capturing: 'Confirmation du paiement...',
    captureFailed: 'Impossible de finaliser le paiement PayPal.',
    sdkLoadFailed: 'Échec du chargement du SDK PayPal.',
    retry: 'Réessayer',
  },
  de: {
    missingClientId: 'Fügen Sie VITE_PAYPAL_CLIENT_ID in Ihrer Umgebung hinzu, um PayPal zu aktivieren.',
    loading: 'PayPal wird geladen...',
    capturing: 'Zahlung wird bestätigt...',
    captureFailed: 'PayPal-Zahlung konnte nicht abgeschlossen werden.',
    sdkLoadFailed: 'PayPal-SDK konnte nicht geladen werden.',
    retry: 'Erneut versuchen',
  },
};

const SCRIPT_ATTR = 'data-nahtas-paypal-sdk';
const sdkPromises = new Map<string, Promise<PayPalNamespace>>();

function loadPayPalSdk(
  clientId: string,
  currency: string,
  locale: string
): Promise<PayPalNamespace> {
  const cacheKey = `${clientId}::${currency}::${locale}`;
  const cached = sdkPromises.get(cacheKey);
  if (cached) return cached;

  const scriptId = `paypal-js-sdk-${locale}-${currency}`;
  const promise = new Promise<PayPalNamespace>((resolve, reject) => {
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;

    if (existing && existing.dataset.loaded === 'true' && window.paypal) {
      resolve(window.paypal);
      return;
    }

    const onReady = () => {
      if (window.paypal) resolve(window.paypal);
      else reject(new Error('PayPal SDK unavailable'));
    };

    if (existing) {
      existing.addEventListener('load', onReady, { once: true });
      existing.addEventListener('error', () => reject(new Error('PayPal SDK load failed')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.setAttribute(SCRIPT_ATTR, 'true');
    script.async = true;
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
      clientId
    )}&currency=${encodeURIComponent(currency)}&locale=${encodeURIComponent(
      locale
    )}&intent=capture`;
    script.onload = () => {
      script.dataset.loaded = 'true';
      onReady();
    };
    script.onerror = () => reject(new Error('PayPal SDK load failed'));
    document.head.appendChild(script);
  }).catch((err) => {
    sdkPromises.delete(cacheKey);
    throw err;
  });

  sdkPromises.set(cacheKey, promise);
  return promise;
}

export default function PayPalCheckoutButton({
  totalCents,
  currency = 'USD',
  lang = 'en',
  labels,
  disabled = false,
  onSuccess,
  onError,
}: PayPalCheckoutButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const amountRef = useRef('0.00');

  onSuccessRef.current = onSuccess;
  onErrorRef.current = onError;

  const [sdkError, setSdkError] = useState('');
  const [loading, setLoading] = useState(true);
  const [capturing, setCapturing] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const clientId = (import.meta.env.VITE_PAYPAL_CLIENT_ID as string | undefined)?.trim() || '';
  const amountValue = (Math.max(1, totalCents) / 100).toFixed(2);
  amountRef.current = amountValue;

  const locale = LOCALE_BY_LANG[lang] ?? 'en_US';
  const baseLabels = DEFAULT_LABELS_BY_LANG[lang] ?? DEFAULT_LABELS_BY_LANG.en;
  const missingClientIdText = labels?.missingClientId ?? baseLabels.missingClientId;
  const loadingText = labels?.loading ?? baseLabels.loading;
  const capturingText = labels?.capturing ?? baseLabels.capturing;
  const captureFailedText = labels?.captureFailed ?? baseLabels.captureFailed;
  const sdkLoadFailedText = labels?.sdkLoadFailed ?? baseLabels.sdkLoadFailed;
  const retryText = labels?.retry ?? baseLabels.retry;

  const triggerRetry = useCallback(() => {
    sdkPromises.clear();
    setSdkError('');
    setLoading(true);
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let buttonsInstance: PayPalButtonsInstance | null = null;

    if (disabled || totalCents <= 0) {
      setLoading(false);
      return;
    }

    if (!clientId) {
      setSdkError(missingClientIdText);
      setLoading(false);
      return;
    }

    setLoading(true);
    setSdkError('');

    loadPayPalSdk(clientId, currency, locale)
      .then(async (paypal) => {
        if (cancelled || !containerRef.current) return;
        containerRef.current.innerHTML = '';

        buttonsInstance = paypal.Buttons({
          style: {
            layout: 'vertical',
            color: 'gold',
            shape: 'pill',
            label: 'paypal',
          },
          createOrder: (_data, actions) =>
            actions.order.create({
              purchase_units: [
                {
                  amount: {
                    currency_code: currency,
                    value: amountRef.current,
                  },
                },
              ],
            }),
          onApprove: async (data, actions) => {
            if (cancelled) return;
            setCapturing(true);
            try {
              const details = await actions.order.capture();
              if (cancelled) return;
              onSuccessRef.current({
                paypalOrderId: details.id || data.orderID || `PP-${Date.now()}`,
                payerEmail: details.payer?.email_address,
                status: details.status || 'COMPLETED',
              });
            } finally {
              if (!cancelled) setCapturing(false);
            }
          },
          onError: (err) => {
            if (cancelled) return;
            setCapturing(false);
            setSdkError(captureFailedText);
            onErrorRef.current?.(captureFailedText);
            console.error(err);
          },
        });

        await buttonsInstance.render(containerRef.current);
      })
      .catch(() => {
        if (cancelled) return;
        setSdkError(sdkLoadFailedText);
        onErrorRef.current?.(sdkLoadFailedText);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      if (buttonsInstance?.close) {
        buttonsInstance.close().catch(() => {});
      }
    };
  }, [
    captureFailedText,
    clientId,
    currency,
    disabled,
    locale,
    missingClientIdText,
    retryCount,
    sdkLoadFailedText,
    totalCents,
  ]);

  if (sdkError) {
    return (
      <div className="space-y-2 rounded-2xl border-2 border-[#2D241E] bg-white p-3 text-xs font-bold text-[#C6613A]">
        <p>{sdkError}</p>
        {clientId && (
          <button
            type="button"
            onClick={triggerRetry}
            className="rounded-full border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-1 text-xs font-black text-[#2D241E]"
          >
            {retryText}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {(loading || capturing) && (
        <p className="text-center text-xs font-bold text-[#2D241E]/70">
          {capturing ? capturingText : loadingText}
        </p>
      )}
      <div
        ref={containerRef}
        className={disabled || capturing ? 'pointer-events-none opacity-50' : ''}
      />
    </div>
  );
}
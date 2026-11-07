import { VietQR } from '../index';
import { QuickLink } from '../quicklink';
import { BankCatalog } from '../banks';
import { DeeplinkGenerator } from '../deeplink';

export interface VietQRNextOptions {
  defaultBank?: string;
  defaultAccount?: string;
  defaultAccountName?: string;
  gatewayUrl?: string;
}

/**
 * Next.js Route Handler (App Router - app/api/vietqr/route.ts)
 */
export function createVietQRNextHandler(options: VietQRNextOptions = {}) {
  return async (request: Request) => {
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    const action = searchParams.get('action') || 'generate';

    if (action === 'banks') {
      return Response.json(BankCatalog.all());
    }

    if (action === 'quicklink') {
      const bank = searchParams.get('bank') || options.defaultBank;
      const account = searchParams.get('account') || options.defaultAccount;

      if (!bank || !account) {
        return Response.json({ error: 'Missing bank or account' }, { status: 400 });
      }

      const link = QuickLink.create(bank, account)
        .setAmount(searchParams.get('amount') ? Number(searchParams.get('amount')) : undefined)
        .setMemo(searchParams.get('memo') || undefined)
        .setAccountName(searchParams.get('accountName') || options.defaultAccountName)
        .setTemplate(searchParams.get('template') || 'compact2')
        .setDomain(searchParams.get('domain') || options.gatewayUrl || 'https://vietqr.net')
        .toUrl();

      return Response.json({ url: link, success: true });
    }

    if (action === 'deeplinks') {
      const bank = searchParams.get('bank') || options.defaultBank;
      const account = searchParams.get('account') || options.defaultAccount;

      if (!bank || !account) {
        return Response.json({ error: 'Missing bank or account' }, { status: 400 });
      }

      const dl = new DeeplinkGenerator(
        bank,
        account,
        searchParams.get('amount') ? Number(searchParams.get('amount')) : undefined,
        searchParams.get('memo') || undefined
      );

      return Response.json({ deeplinks: dl.getAll(), success: true });
    }

    // Default: generate EMVCo payload
    let bank = searchParams.get('bank') || options.defaultBank;
    let account = searchParams.get('account') || options.defaultAccount;
    let amount = searchParams.get('amount') ? Number(searchParams.get('amount')) : undefined;
    let memo = searchParams.get('memo') || undefined;
    let accountName = searchParams.get('accountName') || options.defaultAccountName;

    if (request.method === 'POST') {
      try {
        const body = await request.json();
        bank = body.bank || bank;
        account = body.account || account;
        amount = body.amount !== undefined ? Number(body.amount) : amount;
        memo = body.memo || memo;
        accountName = body.accountName || accountName;
      } catch (_) {
        // ignore json parse error, fall back to query params
      }
    }

    if (!bank || !account) {
      return Response.json({ error: 'Missing bank or account' }, { status: 400 });
    }

    const qr = VietQR.build({
      bank,
      account,
      amount,
      memo,
      accountName,
    });

    return Response.json({ qrCode: qr, success: true });
  };
}

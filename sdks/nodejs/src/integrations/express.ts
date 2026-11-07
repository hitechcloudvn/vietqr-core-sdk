import { VietQR } from '../index';
import { QuickLink } from '../quicklink';
import { BankCatalog } from '../banks';
import { DeeplinkGenerator } from '../deeplink';

export interface VietQRExpressOptions {
  defaultBank?: string;
  defaultAccount?: string;
  defaultAccountName?: string;
  gatewayUrl?: string;
}

/**
 * Express middleware / router helper for VietQR endpoints.
 * Automatically mounts:
 * - GET /banks: List supported banks
 * - POST /generate: Generate EMVCo QR code string
 * - GET /quicklink: Generate visual QR image URL
 * - GET /deeplinks: Generate mobile banking app deeplinks
 */
export function createVietQRExpressHandler(options: VietQRExpressOptions = {}) {
  return (req: any, res: any, next?: any) => {
    const url = req.url || '';
    const method = req.method || 'GET';

    if (url.startsWith('/banks') && method === 'GET') {
      return res.json(BankCatalog.all());
    }

    if (url.startsWith('/generate') && (method === 'POST' || method === 'GET')) {
      const data = method === 'POST' ? req.body : req.query;
      const bank = data.bank || options.defaultBank;
      const account = data.account || options.defaultAccount;

      if (!bank || !account) {
        return res.status(400).json({ error: 'Missing required parameters: bank and account' });
      }

      const qr = VietQR.build({
        bank,
        account,
        amount: data.amount ? Number(data.amount) : undefined,
        memo: data.memo,
        accountName: data.accountName || options.defaultAccountName,
        serviceType: data.serviceType || 'QRIBFTTA'
      });

      return res.json({ qrCode: qr, success: true });
    }

    if (url.startsWith('/quicklink') && method === 'GET') {
      const query = req.query || {};
      const bank = query.bank || options.defaultBank;
      const account = query.account || options.defaultAccount;

      if (!bank || !account) {
        return res.status(400).json({ error: 'Missing required query: bank and account' });
      }

      const link = QuickLink.create(bank, account)
        .setAmount(query.amount ? Number(query.amount) : undefined)
        .setMemo(query.memo)
        .setAccountName(query.accountName || options.defaultAccountName)
        .setTemplate(query.template || 'compact2')
        .setDomain(query.domain || options.gatewayUrl || 'https://vietqr.net')
        .toUrl();

      return res.json({ url: link, success: true });
    }

    if (url.startsWith('/deeplinks') && method === 'GET') {
      const query = req.query || {};
      const bank = query.bank || options.defaultBank;
      const account = query.account || options.defaultAccount;

      if (!bank || !account) {
        return res.status(400).json({ error: 'Missing required query: bank and account' });
      }

      const dl = new DeeplinkGenerator(
        bank,
        account,
        query.amount ? Number(query.amount) : undefined,
        query.memo
      );

      return res.json({ deeplinks: dl.getAll(), success: true });
    }

    if (next) {
      return next();
    }

    return res.status(404).json({ error: 'Not found' });
  };
}

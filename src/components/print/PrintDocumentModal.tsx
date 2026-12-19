import React, { useState } from 'react';
import { Printer, X, FileText, Truck } from 'lucide-react';
import { SaleRecord } from '../../types/erp';
import { formatBDT, formatQty } from '../../lib/unit-converter';
import { useSitePrefs } from '../../context/SitePrefsContext';

interface PrintDocumentModalProps {
  sale: SaleRecord;
  initialMode?: 'invoice' | 'challan';
  onClose: () => void;
}

export function PrintDocumentModal({
  sale,
  initialMode = 'invoice',
  onClose,
}: PrintDocumentModalProps) {
  const { siteSettings } = useSitePrefs();
  const [mode, setMode] = useState<'invoice' | 'challan'>(initialMode);

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(sale.saleDate).toLocaleString('en-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 p-2 sm:p-6 print:static print:bg-white print:p-0">
      <div className="w-full max-w-4xl rounded-xl border border-slate-200 bg-white shadow-xl print:max-w-none print:border-none print:shadow-none">
        {/* Toolbar (Hidden on Print) */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setMode('invoice')}
              className={`flex-1 sm:flex-initial min-h-[38px] flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'invoice'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-4 w-4" />
              Invoice (মেমো)
            </button>
            <button
              type="button"
              onClick={() => setMode('challan')}
              className={`flex-1 sm:flex-initial min-h-[38px] flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'challan'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Truck className="h-4 w-4" />
              Challan (চালান)
            </button>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-initial min-h-[40px] inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              <Printer className="h-4 w-4" />
              Print A4
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div className="print-only-root p-4 sm:p-10 text-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 uppercase">
                {siteSettings.businessName}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                {siteSettings.invoiceSubtitle}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {siteSettings.invoiceSubnote}
              </p>
              {(siteSettings.phone || siteSettings.addressEn || siteSettings.addressBn) && (
                <p className="text-xs text-slate-600 mt-1 font-mono">
                  {[
                    siteSettings.phone ? `Phone: ${siteSettings.phone}` : '',
                    siteSettings.addressEn || siteSettings.addressBn,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>
            <div className="text-left sm:text-right">
              <div className="inline-block border border-slate-900 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
                {mode === 'invoice' ? 'SALES INVOICE / বিল' : 'DELIVERY CHALLAN / চালান'}
              </div>
              <p className="mt-2 font-mono text-sm font-semibold">
                {mode === 'invoice' ? sale.invoiceNo : `CH-${sale.invoiceNo}`}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">{formattedDate}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 border-b border-slate-200 pb-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {mode === 'invoice' ? 'Bill To (ক্রেতা)' : 'Deliver To (প্রাপক)'}
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {sale.customerName}
              </p>
              {sale.customerPhone && (
                <p className="font-mono text-xs text-slate-600 mt-0.5">
                  Phone: {sale.customerPhone}
                </p>
              )}
              {sale.customerAddress && (
                <p className="text-xs text-slate-600 mt-0.5">
                  {sale.customerAddress}
                </p>
              )}
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Document Details
              </p>
              <p className="mt-1 text-xs text-slate-700">
                Ref Invoice:{' '}
                <span className="font-mono font-medium">{sale.invoiceNo}</span>
              </p>
              {mode === 'invoice' ? (
                <p className="text-xs text-slate-700 mt-0.5">
                  Payment Method:{' '}
                  <span className="font-medium">{sale.paymentMethod}</span>
                </p>
              ) : (
                <p className="text-xs text-slate-700 mt-0.5">
                  Copy:{' '}
                  <span className="font-medium">
                    Driver &amp; Gate Pass (No Prices)
                  </span>
                </p>
              )}
              {sale.note && (
                <p className="text-xs text-slate-600 mt-0.5">Note: {sale.note}</p>
              )}
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-slate-900 text-left text-xs font-semibold text-slate-700">
                  <th className="py-2.5 pr-2 w-8">#</th>
                  <th className="py-2.5 pr-3">পণ্য ও বিবরণ</th>
                  <th className="py-2.5 px-2 text-right">পরিমাণ</th>
                  {mode === 'challan' ? (
                    <th className="py-2.5 pl-2 text-right">বেস ইউনিট</th>
                  ) : (
                    <>
                      <th className="py-2.5 px-2 text-right">দর</th>
                      <th className="py-2.5 pl-2 text-right">মোট</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {sale.items.map((item, idx) => (
                  <tr key={item.id ?? idx}>
                    <td className="py-2.5 pr-2 font-mono text-xs text-slate-500 align-top">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 pr-3 align-top">
                      <p className="font-medium text-slate-900">
                        {item.productName}
                      </p>
                      {(item.serialNumbers || item.warrantyMonths) && (
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {item.warrantyMonths
                            ? `Warranty: ${item.warrantyMonths}m`
                            : ''}
                          {item.warrantyMonths && item.serialNumbers
                            ? ' · '
                            : ''}
                          {item.serialNumbers ? `S/N: ${item.serialNumbers}` : ''}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono align-top whitespace-nowrap">
                      {formatQty(item.quantity)} {item.unitName}
                    </td>
                    {mode === 'challan' ? (
                      <td className="py-2.5 pl-2 text-right font-mono text-slate-600 align-top whitespace-nowrap">
                        {formatQty(item.baseQuantity)} {item.baseUnit}
                      </td>
                    ) : (
                      <>
                        <td className="py-2.5 px-2 text-right font-mono align-top whitespace-nowrap">
                          {formatBDT(item.unitPrice)}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-medium align-top whitespace-nowrap">
                          {formatBDT(item.lineTotal)}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {mode === 'invoice' ? (
            <div className="mt-6 flex justify-end border-t border-slate-200 pt-5">
              <div className="w-full sm:max-w-xs space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>সাব-টোটাল (Subtotal)</span>
                  <span className="font-mono">{formatBDT(sale.subtotal)}</span>
                </div>
                {sale.discount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>ডিসকাউন্ট</span>
                    <span className="font-mono">
                      -{formatBDT(sale.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900">
                  <span>মোট বিল (Net Total)</span>
                  <span className="font-mono">{formatBDT(sale.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>জমা (Paid)</span>
                  <span className="font-mono">{formatBDT(sale.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>বর্তমান বিলের বাকি</span>
                  <span className="font-mono">{formatBDT(sale.dueAmount)}</span>
                </div>
                {sale.customerId !== null && (
                  <>
                    <div className="flex justify-between text-slate-600 border-t border-dashed border-slate-200 pt-2">
                      <span>পূর্বের বকেয়া</span>
                      <span className="font-mono">
                        {formatBDT(sale.previousDue)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-base font-bold text-slate-900">
                      <span>সর্বমোট বকেয়া</span>
                      <span className="font-mono">
                        {formatBDT(sale.currentTotalDue)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-600">
              <p>
                {siteSettings.challanNote ||
                  'উপরোক্ত মালামাল সঠিক ও অক্ষত অবস্থায় বুঝিয়া পাইলাম। (Received the above goods in good condition.)'}
              </p>
            </div>
          )}

          <div className="mt-12 sm:mt-16 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8 pt-4 text-center text-xs text-slate-600">
            <div>
              <div className="border-t border-slate-400 pt-2">
                ক্রেতা / প্রাপকের স্বাক্ষর
              </div>
            </div>
            {mode === 'challan' && (
              <div>
                <div className="border-t border-slate-400 pt-2">
                  ড্রাইভারের স্বাক্ষর
                </div>
              </div>
            )}
            <div className={mode === 'invoice' ? 'sm:col-start-3' : ''}>
              <div className="border-t border-slate-400 pt-2">
                {siteSettings.invoiceSignatureLabel ||
                  `${siteSettings.businessName} (Authorized)`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

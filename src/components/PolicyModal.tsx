import { X } from 'lucide-react';

export type PolicyTab = 'terms' | 'privacy' | 'refund';

interface PolicyModalProps {
  activeTab: PolicyTab | null;
  onSelectTab: (tab: PolicyTab) => void;
  onClose: () => void;
}

const TABS: Array<{ id: PolicyTab; label: string }> = [
  { id: 'terms', label: 'Terms of Service' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'refund', label: 'Refund Policy' },
];

export function PolicyModal({ activeTab, onSelectTab, onClose }: PolicyModalProps) {
  if (!activeTab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Store policies"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-stone-300 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header & Policy Switcher */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-[#faf8f5] px-5 py-3.5">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Policy sections">
            {TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectTab(tab.id)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-stone-500'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy dialog"
            className="rounded border border-stone-300 p-1.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Policy Body */}
        <div className="overflow-y-auto px-6 py-5 text-sm leading-relaxed text-stone-700">
          {activeTab === 'terms' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-stone-950">Terms of Service</h2>

              <div>
                <h3 className="font-semibold text-stone-900">1. Online Store Terms</h3>
                <p className="mt-1">
                  By accessing or using the EKR Bookstore website, you agree to be bound by these
                  terms and conditions, including any additional terms, conditions, and policies
                  referenced herein. Unauthorized use of this website may give rise to a claim for
                  damages and/or be a criminal offense.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">2. Razorpay Payment Gateway</h3>
                <p className="mt-1">
                  All transactions on the EKR Bookstore website are securely processed through
                  Razorpay, a trusted payment gateway. By using this service, you agree to
                  Razorpay&apos;s terms and conditions. EKR Bookstore does not store any payment
                  card details on our servers; all payment processing is handled securely by
                  Razorpay.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">
                  3. Accuracy, Completeness, and Timeliness of Information
                </h3>
                <p className="mt-1">
                  EKR Bookstore strives to ensure that the information on our website is accurate and
                  up to date. However, we do not warrant that the information provided is complete,
                  accurate, or current. The content on this site is provided for general information
                  purposes only and should not be relied upon without consulting more accurate,
                  complete, or timely sources of information. Any reliance on the information on
                  this site is at your own risk.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">4. Contact Information</h3>
                <p className="mt-1">
                  If you have any questions or concerns regarding these terms and conditions, please
                  contact us at{' '}
                  <a
                    href="mailto:earth.kumar.roy9752@gmail.com"
                    className="font-medium text-amber-800 underline"
                  >
                    earth.kumar.roy9752@gmail.com
                  </a>
                  . EKR Bookstore is committed to addressing your concerns promptly and ensuring a
                  satisfactory experience.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-stone-950">Privacy Policy</h2>
              <p>
                At EKR Bookstore, we value your privacy and are committed to protecting your
                personal information. This privacy policy outlines how we collect, use, and protect
                your data.
              </p>

              <div>
                <h3 className="font-semibold text-stone-900">1. Information Collection</h3>
                <p className="mt-1">
                  EKR Bookstore collects personal information when you make a purchase, sign up for
                  updates, or otherwise interact with our website. This information may include your
                  name, email address, phone number, and transaction reference details.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">2. Use of Information</h3>
                <p className="mt-1">
                  The information EKR Bookstore collects is used to process your orders, deliver
                  purchased eBooks, provide customer service, and improve our website. We may also
                  use your information to send updates about new titles or special offers.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">3. Protection of Information</h3>
                <p className="mt-1">
                  EKR Bookstore is committed to ensuring that your information is secure. To prevent
                  unauthorized access or disclosure, we maintain suitable physical, electronic, and
                  managerial procedures to safeguard the information we collect online.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">4. Third-Party Disclosure</h3>
                <p className="mt-1">
                  EKR Bookstore does not sell, trade, or otherwise transfer your personal
                  information to outside parties unless required by law or as necessary to process
                  your transactions (such as with payment processors like Razorpay).
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">5. Cookies</h3>
                <p className="mt-1">
                  The EKR Bookstore website may use cookies to enhance your experience and collect
                  data about site traffic and interaction. You can choose to accept or decline
                  cookies through your browser settings.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">6. Your Consent</h3>
                <p className="mt-1">
                  By using the EKR Bookstore website, you consent to our privacy policy.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'refund' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-stone-950">Refund Policy</h2>
              <p>
                At EKR Bookstore, we strive to provide our customers with the best possible service.
                However, due to the nature of digital products, all sales are final, and we do not
                offer refunds on any transactions.
              </p>

              <div>
                <h3 className="font-semibold text-stone-900">1. No Refunds</h3>
                <p className="mt-1">
                  Once a transaction is completed and the eBook links are issued, the sale is
                  final, and no refunds will be issued. EKR Bookstore recommends verifying the
                  selected titles in your bag before completing payment.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">2. Failed Delivery or Access</h3>
                <p className="mt-1">
                  If you successfully complete a transaction but do not receive or cannot access
                  your eBook due to technical issues, contact us immediately at{' '}
                  <a
                    href="mailto:earth.kumar.roy9752@gmail.com"
                    className="font-medium text-amber-800 underline"
                  >
                    earth.kumar.roy9752@gmail.com
                  </a>{' '}
                  with your Razorpay Payment ID attached. After verifying your purchase, EKR
                  Bookstore will ensure your eBook is delivered directly to your email or WhatsApp.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">
                  3. eBook Access and Redistribution Restrictions
                </h3>
                <p className="mt-1">
                  Purchased eBooks are licensed strictly for the buyer&apos;s personal academic or
                  reference use. Unauthorized redistribution, public uploading, or commercial
                  resale of files or links is prohibited and may result in access revocation and
                  legal action.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">
                  4. Partial Payment Terms and Legal Agreement
                </h3>
                <p className="mt-1">
                  If opting for any seller-approved partial or deferred payment arrangement, buyers
                  must submit accurate identification and complete the required agreement prior to
                  access. Submission of incorrect data or failure to settle the remaining balance
                  will result in permanent access removal and legal action.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-stone-900">5. Contact Information</h3>
                <p className="mt-1">
                  For any issues regarding your purchase, including access difficulties or billing
                  queries, contact us promptly at{' '}
                  <a
                    href="mailto:earth.kumar.roy9752@gmail.com"
                    className="font-medium text-amber-800 underline"
                  >
                    earth.kumar.roy9752@gmail.com
                  </a>
                  .
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
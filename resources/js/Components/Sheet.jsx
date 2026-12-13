/** A sheet that slides up from the bottom, over everything. */
export default function Sheet({ onClose, children, tall = false }) {
    return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40" onClick={onClose} role="dialog" aria-modal="true">
            <div className={`w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl ${tall ? 'max-h-[92vh]' : ''}`} onClick={(e) => e.stopPropagation()}>{children}</div>
        </div>
    );
}

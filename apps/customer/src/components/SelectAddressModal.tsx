import React from "react";
import type { Address } from "@/types";
import { formatAddressDisplay } from "@/lib/location";

interface SelectAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  addresses: Address[];
  selectedAddressId: number | null | undefined;
  onSelectAddress: (addr: Address) => void;
  onAddNewAddress: () => void;
  onEditAddress: (addr: Address) => void;
  onDeleteAddress: (id: number) => void;
}

export const SelectAddressModal: React.FC<SelectAddressModalProps> = ({
  isOpen,
  onClose,
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddNewAddress,
  onEditAddress,
  onDeleteAddress,
}) => {
  if (!isOpen) return null;

  const getTagEmoji = (tag?: string) => {
    switch ((tag || "Home").toLowerCase()) {
      case "work":
      case "office":
        return "🏢";
      case "hotel":
        return "🏨";
      case "other":
        return "👥";
      case "home":
      default:
        return "🏠";
    }
  };

  return (
    <div className="fixed inset-0 z-[600] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      {/* Backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal / Bottom Sheet Content */}
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E4E0F5] flex items-center justify-between bg-white sticky top-0 z-20">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1A1A2E] flex items-center gap-2">
              <span>📍</span>
              <span>Select delivery location</span>
            </h3>
            <p className="text-xs text-[#7C6FA0] mt-0.5">
              Choose from your saved addresses or add a new location
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F4F1FF] hover:bg-[#EBE6FD] text-[#5B21F5] flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Action Row: Full-width Add New Address Button */}
          <div>
            <button
              type="button"
              onClick={onAddNewAddress}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-3.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-[0.98] text-white font-extrabold text-sm rounded-2xl transition-all shadow-md shadow-[#5B21F5]/25 cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-base font-black">
                +
              </span>
              <span>Add new address</span>
            </button>
          </div>

          {/* Saved Addresses Section */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-[#1A1A2E] uppercase tracking-wider">
                Your saved addresses
              </span>
              <span className="text-[11px] text-[#7C6FA0] font-medium">
                {addresses.length} saved
              </span>
            </div>

            {addresses.length === 0 ? (
              <div className="text-center py-8 px-4 bg-[#FAF9FF] rounded-2xl border border-dashed border-[#D4CEF2]">
                <div className="text-4xl mb-2">🏠</div>
                <h4 className="text-sm font-bold text-[#1A1A2E]">No saved addresses</h4>
                <p className="text-xs text-[#7C6FA0] mt-1 max-w-xs mx-auto">
                  You haven't added any delivery addresses yet. Add an address with exact doorstep map pin to start ordering.
                </p>
                <button
                  type="button"
                  onClick={onAddNewAddress}
                  className="mt-4 px-5 py-2.5 bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <span>+</span>
                  <span>Add Your First Address</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  const displayTag = addr.tag || "Home";
                  const fullAddress = formatAddressDisplay(addr);

                  return (
                    <div
                      key={addr.id}
                      onClick={() => onSelectAddress(addr)}
                      className={`relative p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                        isSelected
                          ? "border-[#5B21F5] bg-[#FAF9FF] shadow-sm"
                          : "border-[#E4E0F5] bg-white hover:border-[#5B21F5]/40 hover:bg-[#FAF9FF]"
                      }`}
                    >
                      {/* Top Bar: Tag & Actions */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getTagEmoji(displayTag)}</span>
                          <span className="text-sm font-extrabold text-[#1A1A2E]">
                            {displayTag}
                          </span>
                          {isSelected && (
                            <span className="px-2 py-0.5 rounded-full bg-[#5B21F5] text-white text-[10px] font-extrabold uppercase tracking-wider">
                              Delivering Here
                            </span>
                          )}
                        </div>

                        {/* Edit & Delete Action Buttons */}
                        <div
                          className="flex items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onEditAddress(addr)}
                            className="text-xs text-[#5B21F5] hover:bg-[#F4F1FF] px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer"
                            title="Edit Address"
                          >
                            Edit
                          </button>
                          {addr.id && (
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Delete ${displayTag} address?`)) {
                                  onDeleteAddress(addr.id!);
                                }
                              }}
                              className="text-xs text-rose-500 hover:bg-rose-50 px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer"
                              title="Delete Address"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Address Text */}
                      <p className="text-xs text-[#4A4560] font-medium mt-1.5 leading-relaxed">
                        {fullAddress}
                      </p>

                      {/* Receiver & Phone */}
                      <div className="mt-2.5 pt-2 border-t border-black/5 flex items-center justify-between text-[11px] text-[#7C6FA0]">
                        <div className="flex items-center gap-1.5">
                          <span>👤</span>
                          <span className="font-semibold text-[#1A1A2E]">
                            {addr.receiver_name || addr.name || "Receiver"}
                          </span>
                          {(addr.receiver_phone || addr.phone) && (
                            <span>• Phone: {addr.receiver_phone || addr.phone}</span>
                          )}
                        </div>

                        {/* GPS Coordinates Badge if available */}
                        {(addr.latitude || addr.longitude) && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-[#5B21F5] font-bold bg-[#EDE9FE] px-2 py-0.5 rounded-md">
                            <span>🛰️</span>
                            <span>GPS Pin Set</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

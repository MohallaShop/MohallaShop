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
    <div className="selectaddressmodal__overlay-001 animate-fade-in">
      {/* Backdrop */}
      <div className="selectaddressmodal__overlay-002" onClick={onClose} />

      {/* Modal / Bottom Sheet Content */}
      <div className="selectaddressmodal__layout-001 animate-slide-up">
        {/* Header */}
        <div className="selectaddressmodal__layout-002">
          <div>
            <h3 className="selectaddressmodal__heading-001">
              <span>📍</span>
              <span>Select delivery location</span>
            </h3>
            <p className="selectaddressmodal__copy-001">
              Choose from your saved addresses or add a new location
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="selectaddressmodal__action-button-001"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="selectaddressmodal__container-001">
          {/* Action Row: Full-width Add New Address Button */}
          <div>
            <button
              type="button"
              onClick={onAddNewAddress}
              className="selectaddressmodal__action-button-002"
            >
              <span className="selectaddressmodal__status-badge-001">
                +
              </span>
              <span>Add new address</span>
            </button>
          </div>

          {/* Saved Addresses Section */}
          <div className="selectaddressmodal__container-002">
            <div className="selectaddressmodal__layout-003">
              <span className="selectaddressmodal__text-001">
                Your saved addresses
              </span>
              <span className="selectaddressmodal__text-002">
                {addresses.length} saved
              </span>
            </div>

            {addresses.length === 0 ? (
              <div className="selectaddressmodal__container-003">
                <div className="selectaddressmodal__container-004">🏠</div>
                <h4 className="selectaddressmodal__heading-002">No saved addresses</h4>
                <p className="selectaddressmodal__copy-002">
                  You haven't added any delivery addresses yet. Add an address with exact doorstep map pin to start ordering.
                </p>
                <button
                  type="button"
                  onClick={onAddNewAddress}
                  className="selectaddressmodal__action-button-003"
                >
                  <span>+</span>
                  <span>Add Your First Address</span>
                </button>
              </div>
            ) : (
              <div className="selectaddressmodal__container-005">
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  const displayTag = addr.tag || "Home";
                  const fullAddress = formatAddressDisplay(addr);

                  return (
                    <div
                      key={addr.id}
                      onClick={() => onSelectAddress(addr)}
                      className={`selectaddressmodal__container-006 ${
                        isSelected
                          ? "selectaddressmodal__container-007"
                          : "selectaddressmodal__container-008"
                      }`}
                    >
                      {/* Top Bar: Tag & Actions */}
                      <div className="selectaddressmodal__layout-004">
                        <div className="selectaddressmodal__layout-005">
                          <span className="selectaddressmodal__text-003">{getTagEmoji(displayTag)}</span>
                          <span className="selectaddressmodal__text-004">
                            {displayTag}
                          </span>
                          {isSelected && (
                            <span className="selectaddressmodal__status-badge-002">
                              Delivering Here
                            </span>
                          )}
                        </div>

                        {/* Edit & Delete Action Buttons */}
                        <div
                          className="selectaddressmodal__layout-006"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onEditAddress(addr)}
                            className="selectaddressmodal__action-button-004"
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
                              className="selectaddressmodal__danger-button-001"
                              title="Delete Address"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Address Text */}
                      <p className="selectaddressmodal__copy-003">
                        {fullAddress}
                      </p>

                      {/* Receiver & Phone */}
                      <div className="selectaddressmodal__layout-007">
                        <div className="selectaddressmodal__layout-006">
                          <span>👤</span>
                          <span className="selectaddressmodal__text-005">
                            {addr.receiver_name || addr.name || "Receiver"}
                          </span>
                          {(addr.receiver_phone || addr.phone) && (
                            <span>• Phone: {addr.receiver_phone || addr.phone}</span>
                          )}
                        </div>

                        {/* GPS Coordinates Badge if available */}
                        {(addr.latitude || addr.longitude) && (
                          <span className="selectaddressmodal__text-006">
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

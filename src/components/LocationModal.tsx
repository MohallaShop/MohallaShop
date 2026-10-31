import { useState, useEffect, useRef, useTransition } from "react";
import { cleanEnglishAddress } from "@/lib/location";

type LocationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  currentAddress: string;
  onSelectAddress: (address: string) => void;
  onUseCurrentLocation: () => void;
  isLocating: boolean;
};

type AddressItem = {
  id: string;
  title: string;
  fullAddress: string;
  type?: string;
};

const DEFAULT_POPULAR_AREAS: AddressItem[] = [
  {
    id: "p-1",
    title: "Mahavirpura",
    fullAddress: "Mahavirpura, Morena, Madhya Pradesh 476001",
    type: "Neighborhood",
  },
  {
    id: "p-2",
    title: "Sadar Bazaar",
    fullAddress: "Main Market, Sadar Bazaar, Morena, Madhya Pradesh 476001",
    type: "Market Area",
  },
  {
    id: "p-3",
    title: "Station Road & Gandhi Colony",
    fullAddress: "Station Road, Gandhi Colony, Morena, Madhya Pradesh 476001",
    type: "Colony",
  },
  {
    id: "p-4",
    title: "Civil Lines & City Center",
    fullAddress: "Civil Lines, Near City Center, Morena, Madhya Pradesh 476001",
    type: "Residential",
  },
  {
    id: "p-5",
    title: "Jiwaji Ganj",
    fullAddress: "Jiwaji Ganj, Morena, Madhya Pradesh 476001",
    type: "Market",
  },
  {
    id: "p-6",
    title: "Nainagarh Road",
    fullAddress: "Nainagarh Road, Morena, Madhya Pradesh 476001",
    type: "Neighborhood",
  },
];

export default function LocationModal({
  isOpen,
  onClose,
  currentAddress,
  onSelectAddress,
  onUseCurrentLocation,
  isLocating,
}: LocationModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<AddressItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [, startTransition] = useTransition();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input when modal opens so mobile keyboard immediately opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 80);
      return () => clearTimeout(timer);
    } else {
      setSearchQuery("");
      setSearchResults([]);
    }
  }, [isOpen]);

  // Prevent background page from scrolling when LocationModal is open
  useEffect(() => {
    if (isOpen) {
      const prevOverflow = document.body.style.overflow;
      const prevTouchAction = document.body.style.touchAction;
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
      return () => {
        document.body.style.overflow = prevOverflow;
        document.body.style.touchAction = prevTouchAction;
      };
    }
  }, [isOpen]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  // Real-time debounce search via Nominatim & local database
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    // Instant filter from local curated database
    const localMatches = DEFAULT_POPULAR_AREAS.filter(
      (a) =>
        a.title.toLowerCase().includes(q.toLowerCase()) ||
        a.fullAddress.toLowerCase().includes(q.toLowerCase()),
    );

    setIsSearching(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          q,
        )}&addressdetails=1&countrycodes=in&limit=8&accept-language=en`;
        const res = await fetch(url, {
          headers: {
            "Accept-Language": "en-US,en;q=1.0",
            "User-Agent": "MohallShop-App/1.0",
          },
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as Array<{
            place_id: number;
            display_name: string;
            address?: Record<string, string>;
          }>;
          const remoteMatches: AddressItem[] = data.map((item) => {
            const addr = item.address || {};

            const rawPrimary =
              addr.suburb ||
              addr.neighbourhood ||
              addr.quarter ||
              addr.residential ||
              addr.road ||
              addr.village ||
              addr.city ||
              addr.town ||
              item.display_name.split(",")[0];

            const cleanTitle = cleanEnglishAddress(rawPrimary);
            const cleanFull = cleanEnglishAddress(item.display_name);

            return {
              id: `geo-${item.place_id}`,
              title: cleanTitle || item.display_name.split(",")[0],
              fullAddress: cleanFull || item.display_name,
              type: cleanEnglishAddress(addr.city || addr.state || "Location"),
            };
          });

          // Merge without exact duplicates
          const seen = new Set<string>();
          const combined: AddressItem[] = [];
          for (const item of [...localMatches, ...remoteMatches]) {
            const key = item.fullAddress.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              combined.push(item);
            }
          }

          startTransition(() => {
            setSearchResults(combined);
            setIsSearching(false);
          });
        } else {
          startTransition(() => {
            setSearchResults(localMatches);
            setIsSearching(false);
          });
        }
      } catch (err: unknown) {
        if ((err as Error)?.name !== "AbortError") {
          startTransition(() => {
            setSearchResults(localMatches);
            setIsSearching(false);
          });
        }
      }
    }, 280);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="locationmodal__overlay-001 animate-in fade-in">
      {/* Backdrop */}
      <div
        className="locationmodal__overlay-002"
        onClick={onClose}
      />

      {/* Modal / Bottom Sheet Container */}
      <div className="locationmodal__layout-001 animate-in slide-in-from-bottom sm:slide-in-from-bottom-4">
        {/* Mobile Drag Indicator */}
        <div className="locationmodal__layout-002">
          <div className="locationmodal__pill-001" />
        </div>

        {/* Modal Header */}
        <div className="locationmodal__layout-003">
          <div>
            <h2 className="locationmodal__heading-001">
              Select your Location
            </h2>
            <p className="locationmodal__copy-001">
              Choose location for fast 8–15 min MohallShop delivery
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="locationmodal__action-button-001"
            aria-label="Close location selector"
          >
            ✕
          </button>
        </div>

        {/* Search Bar Input */}
        <div className="locationmodal__container-001">
          <div className="locationmodal__layout-004">
            <span className="locationmodal__text-001">
              ⌕
            </span>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search delivery location, area, colony..."
              className="locationmodal__form-field-001"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  searchInputRef.current?.focus();
                }}
                className="locationmodal__action-button-002"
                title="Clear"
              >
                ✕
              </button>
            ) : null}
          </div>
        </div>

        {/* Action: Use Current Location (GPS) */}
        <div className="locationmodal__container-002">
          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={isLocating}
            className={`locationmodal__action-button-003 ${isLocating
                ? "locationmodal__action-button-004"
                : "locationmodal__action-button-005"
              }`}
          >
            <div className="locationmodal__layout-005">
              {isLocating ? (
                <span className="locationmodal__status-badge-001" />
              ) : (
                "⌖"
              )}
            </div>
            <div className="locationmodal__container-003">
              <div className="locationmodal__layout-006">
                <span>
                  {isLocating ? "Detecting GPS coordinates..." : "Use current location"}
                </span>
                {!isLocating && (
                  <span className="locationmodal__status-badge-002 py-0.2">
                    GPS Live
                  </span>
                )}
              </div>
              <div className="locationmodal__container-004">
                {isLocating
                  ? "Asking device permission & reverse geocoding address..."
                  : "Enable device location for precise street delivery address"}
              </div>
            </div>
            <span className="locationmodal__text-002">
              ›
            </span>
          </button>
        </div>

        {/* Scrollable Results / Suggestions List */}
        <div className="locationmodal__container-005">
          {/* If search query has typed text */}
          {searchQuery.trim() ? (
            <div>
              <div className="locationmodal__layout-007">
                <span>Matching Locations</span>
                {isSearching && (
                  <span className="locationmodal__text-003">
                    Searching...
                  </span>
                )}
              </div>

              {searchResults.length > 0 ? (
                <div className="locationmodal__container-006">
                  {searchResults.map((item) => {
                    const isSelected =
                      currentAddress &&
                      currentAddress.toLowerCase().includes(item.title.toLowerCase());
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectAddress(item.fullAddress);
                          onClose();
                        }}
                        className={"locationmodal__action-button-006 ..."}
                      >

                        <div className="locationmodal__container-003">
                          <div className="locationmodal__container-007">
                            {item.title}
                          </div>
                          <div className="locationmodal__container-008">
                            {item.fullAddress}
                          </div>
                        </div>
                        {isSelected && (
                          <span className="locationmodal__status-badge-003">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : !isSearching ? (
                <div className="locationmodal__container-009">
                  <div className="locationmodal__container-010">🔍</div>
                  <div className="locationmodal__container-011">
                    No locations found for "{searchQuery}"
                  </div>
                  <p className="locationmodal__copy-002">
                    Try typing your colony, mohalla, road or landmark name.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAddress(searchQuery.trim());
                      onClose();
                    }}
                    className="locationmodal__action-button-007"
                  >
                    Deliver to "{searchQuery.trim()}" directly →
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            /* Default: Recent / Popular Neighborhoods */
            <div>
              <div className="locationmodal__container-012">
                Popular & Saved Delivery Areas
              </div>
              <div className="locationmodal__container-006">
                {DEFAULT_POPULAR_AREAS.map((item) => {
                  const isSelected =
                    currentAddress &&
                    currentAddress.toLowerCase().includes(item.title.toLowerCase());
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectAddress(item.fullAddress);
                        onClose();
                      }}
                      className={`locationmodal__action-button-008 ${isSelected
                          ? "locationmodal__action-button-009"
                          : "locationmodal__action-button-010"
                        }`}
                    >
                      <span className="locationmodal__text-004">
                        📍
                      </span>
                      <div className="locationmodal__container-003">
                        <div className="locationmodal__layout-008">
                          <span className="locationmodal__text-005">
                            {item.title}
                          </span>
                          {item.type && (
                            <span className="locationmodal__text-006 py-0.2">
                              {item.type}
                            </span>
                          )}
                        </div>
                        <div className="locationmodal__container-013">
                          {item.fullAddress}
                        </div>
                      </div>
                      {isSelected ? (
                        <span className="locationmodal__status-badge-003">
                          ✓
                        </span>
                      ) : (
                        <span className="locationmodal__text-007">
                          ›
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

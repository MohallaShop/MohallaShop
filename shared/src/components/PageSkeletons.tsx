import React from "react";

export function ShopSkeleton() {
  return (
    <div className="pageskeletons__container-001 animate-fade-in">
      {/* Fake shop hero banner */}
      <div className="pageskeletons__container-002 skeleton-shimmer" />

      {/* Fake shop info card */}
      <div className="pageskeletons__card-001">
        <div className="pageskeletons__layout-001">
          {/* Fake shop DP */}
          <div className="pageskeletons__container-003 skeleton-shimmer" />
          <div className="pageskeletons__container-004">
            <div className="pageskeletons__layout-002">
              <div className="pageskeletons__container-005">
                <div className="pageskeletons__container-006 skeleton-shimmer" />
                <div className="pageskeletons__layout-003">
                  <div className="pageskeletons__container-007 skeleton-shimmer" />
                  <div className="pageskeletons__container-008 skeleton-shimmer" />
                  <div className="pageskeletons__container-009 skeleton-shimmer" />
                </div>
              </div>
              <div className="pageskeletons__container-010 skeleton-shimmer" />
            </div>
            <div className="pageskeletons__pill-001 skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Fake category tabs */}
      <div className="pageskeletons__layout-004">
        {[70, 85, 95, 80, 90].map((w, i) => (
          <div
            key={i}
            className="pageskeletons__pill-002 skeleton-shimmer"
            style={{ width: `${w}px` }}
          />
        ))}
      </div>

      {/* Fake Section Heading */}
      <div className="pageskeletons__layout-005">
        <div className="pageskeletons__container-011 skeleton-shimmer" />
        <div className="pageskeletons__container-012 skeleton-shimmer" />
      </div>

      {/* Fake Product Grid */}
      <div className="pageskeletons__grid-001">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="pageskeletons__card-002"
          >
            <div className="pageskeletons__container-013 skeleton-shimmer" />
            <div className="pageskeletons__container-014">
              <div className="pageskeletons__container-015 skeleton-shimmer" />
              <div className="pageskeletons__container-016 skeleton-shimmer" />
            </div>
            <div className="pageskeletons__layout-006">
              <div className="pageskeletons__container-017 skeleton-shimmer" />
              <div className="pageskeletons__container-018 skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AccountSkeleton() {
  return (
    <div className="pageskeletons__container-019 animate-fade-in">
      {/* Fake customer profile card */}
      <div className="pageskeletons__card-003">
        <div className="pageskeletons__layout-007">
          <div className="pageskeletons__container-020 skeleton-shimmer" />
          <div className="pageskeletons__container-021">
            <div className="pageskeletons__container-022 skeleton-shimmer" />
            <div className="pageskeletons__container-023 skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Fake quick action pills */}
      <div className="pageskeletons__grid-002">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="pageskeletons__card-004 skeleton-shimmer"
          />
        ))}
      </div>

      {/* Fake settings list */}
      <div className="pageskeletons__card-005">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="pageskeletons__layout-008">
            <div className="pageskeletons__layout-009">
              <div className="pageskeletons__container-024 skeleton-shimmer" />
              <div className="pageskeletons__container-025">
                <div className="pageskeletons__container-026 skeleton-shimmer" />
                <div className="pageskeletons__container-027 skeleton-shimmer" />
              </div>
            </div>
            <div className="pageskeletons__pill-003 skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AllShopsSkeleton() {
  return (
    <div className="pageskeletons__container-028 animate-fade-in">
      {/* Fake header box */}
      <div className="pageskeletons__card-006">
        <div className="pageskeletons__container-022 skeleton-shimmer" />
        <div className="pageskeletons__container-029 skeleton-shimmer" />
        <div className="pageskeletons__container-030 skeleton-shimmer" />
      </div>

      {/* Fake shop cards list */}
      <div className="pageskeletons__container-031">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="pageskeletons__card-007"
          >
            <div className="pageskeletons__container-032 skeleton-shimmer" />
            <div className="pageskeletons__container-004">
              <div className="pageskeletons__container-033 skeleton-shimmer" />
              <div className="pageskeletons__layout-003">
                <div className="pageskeletons__container-034 skeleton-shimmer" />
                <div className="pageskeletons__container-035 skeleton-shimmer" />
                <div className="pageskeletons__container-036 skeleton-shimmer" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SearchSkeleton() {
  return (
    <div className="pageskeletons__container-037 animate-fade-in">
      <div className="pageskeletons__card-008">
        <div className="pageskeletons__layout-010">
          <div className="pageskeletons__container-038 skeleton-shimmer" />
          <div className="pageskeletons__container-039 skeleton-shimmer" />
        </div>
      </div>
      <div className="pageskeletons__grid-003">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="pageskeletons__card-009"
          >
            <div className="pageskeletons__container-040 skeleton-shimmer" />
            <div className="pageskeletons__container-041 skeleton-shimmer" />
            <div className="pageskeletons__container-042 skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div className="pageskeletons__container-043 animate-fade-in">
      {/* Fake Header Row */}
      <div className="pageskeletons__layout-010">
        <div className="pageskeletons__container-044 skeleton-shimmer" />
        <div className="pageskeletons__pill-004 skeleton-shimmer" />
      </div>

      <div className="pageskeletons__grid-004">
        {/* Fake Cart Items List */}
        <div className="pageskeletons__container-045">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="pageskeletons__card-010"
            >
              <div className="pageskeletons__container-046 skeleton-shimmer" />
              <div className="pageskeletons__container-004">
                <div className="pageskeletons__container-047 skeleton-shimmer" />
                <div className="pageskeletons__container-035 skeleton-shimmer" />
              </div>
              <div className="pageskeletons__container-048 skeleton-shimmer" />
            </div>
          ))}

          {/* Fake Delivery Slot Banner */}
          <div className="pageskeletons__card-011 skeleton-shimmer" />
        </div>

        {/* Fake Bill Summary Sidebar */}
        <div className="pageskeletons__container-049">
          <div className="pageskeletons__card-012">
            <div className="pageskeletons__container-050 skeleton-shimmer" />
            <div className="pageskeletons__container-051">
              <div className="pageskeletons__layout-011">
                <div className="pageskeletons__container-036 skeleton-shimmer" />
                <div className="pageskeletons__container-034 skeleton-shimmer" />
              </div>
              <div className="pageskeletons__layout-011">
                <div className="pageskeletons__container-052 skeleton-shimmer" />
                <div className="pageskeletons__container-053 skeleton-shimmer" />
              </div>
              <div className="pageskeletons__layout-011">
                <div className="pageskeletons__container-035 skeleton-shimmer" />
                <div className="pageskeletons__container-054 skeleton-shimmer" />
              </div>
              <div className="pageskeletons__layout-012">
                <div className="pageskeletons__container-055 skeleton-shimmer" />
                <div className="pageskeletons__container-056 skeleton-shimmer" />
              </div>
            </div>
            <div className="pageskeletons__container-057 skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderDetailsSkeleton() {
  return (
    <div className="pageskeletons__container-058 animate-fade-in">
      {/* Fake Order Status Card */}
      <div className="pageskeletons__card-013">
        <div className="pageskeletons__layout-010">
          <div className="pageskeletons__container-014">
            <div className="pageskeletons__container-059 skeleton-shimmer" />
            <div className="pageskeletons__container-060 skeleton-shimmer" />
          </div>
          <div className="pageskeletons__pill-005 skeleton-shimmer" />
        </div>
        {/* Fake Timeline */}
        <div className="pageskeletons__layout-013">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="pageskeletons__layout-014">
              <div className="pageskeletons__pill-006 skeleton-shimmer" />
              <div className="pageskeletons__container-061 skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* Fake Items Card */}
      <div className="pageskeletons__card-014">
        <div className="pageskeletons__container-050 skeleton-shimmer" />
        <div className="pageskeletons__container-062">
          {[1, 2].map((i) => (
            <div key={i} className="pageskeletons__layout-015">
              <div className="pageskeletons__layout-016">
                <div className="pageskeletons__container-063 skeleton-shimmer" />
                <div className="pageskeletons__container-026 skeleton-shimmer" />
              </div>
              <div className="pageskeletons__container-064 skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GenericPageSkeleton() {
  return (
    <div className="pageskeletons__container-065 animate-fade-in">
      <div className="pageskeletons__container-066 skeleton-shimmer" />
      <div className="pageskeletons__grid-005">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="pageskeletons__card-014">
            <div className="pageskeletons__container-067 skeleton-shimmer" />
            <div className="pageskeletons__container-041 skeleton-shimmer" />
            <div className="pageskeletons__container-068 skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * HomePageSkeleton / FullPageSkeleton — Realistic 1:1 skeleton for MohallaShop homepage
 * Matches the actual header, location, search bar, compact category row, hero banner,
 * shop cards carousel, and product card carousels with smooth CSS shimmer wave.
 */
export function HomePageSkeleton({ includeHeader = true }: { includeHeader?: boolean }) {
  return (
    <div className="pageskeletons__layout-017 animate-fade-in">
      {/* ── 1. HEADER SKELETON (1:1 with MohallaShop Header & Lavender Theme) ── */}
      {includeHeader && (
        <header className="pageskeletons__header-001">
          {/* Mobile Top Row (< 768px) */}
          <div className="pageskeletons__layout-018">
            {/* Delivery Location Block */}
            <div className="pageskeletons__layout-003">
              <div className="pageskeletons__container-069 skeleton-shimmer" />
              <div className="pageskeletons__layout-019">
                <div className="pageskeletons__container-070 skeleton-shimmer" />
                <div className="pageskeletons__container-071 skeleton-shimmer" />
              </div>
            </div>
            {/* Actions: Cart + Avatar */}
            <div className="pageskeletons__layout-020">
              <div className="pageskeletons__container-072 skeleton-shimmer" />
              <div className="pageskeletons__pill-006 skeleton-shimmer" />
            </div>
          </div>

          {/* Mobile Search Row (< 768px) */}
          <div className="pageskeletons__container-073">
            <div className="pageskeletons__layout-021">
              <div className="pageskeletons__layout-022">
                <div className="pageskeletons__pill-007 skeleton-shimmer" />
                <div className="pageskeletons__container-074 skeleton-shimmer" />
              </div>
              <div className="pageskeletons__container-069 skeleton-shimmer" />
            </div>
          </div>

          {/* Desktop Single-Row Header (>= 768px) */}
          <div className="pageskeletons__container-075">
            {/* Left: Brand Logo + Divider + Location */}
            <div className="pageskeletons__layout-016">
              <div className="pageskeletons__layout-003">
                <div className="pageskeletons__container-076 skeleton-shimmer" />
                <div className="pageskeletons__container-077 skeleton-shimmer" />
              </div>
              <div className="pageskeletons__container-078" />
              <div className="pageskeletons__layout-019">
                <div className="pageskeletons__container-079 skeleton-shimmer" />
                <div className="pageskeletons__container-080 skeleton-shimmer" />
              </div>
            </div>

            {/* Center: Search Bar */}
            <div className="pageskeletons__container-081">
              <div className="pageskeletons__layout-023">
                <div className="pageskeletons__layout-024">
                  <div className="pageskeletons__pill-007 skeleton-shimmer" />
                  <div className="pageskeletons__container-082 skeleton-shimmer" />
                </div>
                <div className="pageskeletons__container-076 skeleton-shimmer" />
              </div>
            </div>

            {/* Right: Cart + Avatar + User text */}
            <div className="pageskeletons__layout-016">
              <div className="pageskeletons__container-083 skeleton-shimmer" />
              <div className="pageskeletons__layout-003">
                <div className="pageskeletons__pill-008 skeleton-shimmer" />
                <div className="pageskeletons__container-084 skeleton-shimmer" />
              </div>
            </div>
          </div>

          {/* Category Navigation Bar Skeleton (Compact Strip) */}
          <div className="pageskeletons__container-085">
            <div className="pageskeletons__layout-025">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                <div key={i} className="pageskeletons__layout-026">
                  <div className="pageskeletons__container-086 skeleton-shimmer" />
                  <div className="pageskeletons__container-087 skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>
        </header>
      )}

      {/* ── 2. MAIN FEED BODY SKELETON ── */}
      <main className="pageskeletons__main-001">
        {/* Hero Banner Skeleton */}
        <div className="pageskeletons__card-015">
          <div className="pageskeletons__container-088">
            <div className="pageskeletons__pill-009 skeleton-shimmer" />
            <div className="pageskeletons__container-089 skeleton-shimmer" />
            <div className="pageskeletons__container-090 skeleton-shimmer" />
            <div className="pageskeletons__container-091 skeleton-shimmer" />
          </div>
          <div className="pageskeletons__container-092 skeleton-shimmer" />
        </div>

        {/* Section 1: Nearby Shops Carousel Skeleton */}
        <div className="pageskeletons__container-093">
          <div className="pageskeletons__layout-027">
            <div className="pageskeletons__layout-003">
              <div className="pageskeletons__container-094 skeleton-shimmer" />
              <div className="pageskeletons__container-095 skeleton-shimmer" />
            </div>
            <div className="pageskeletons__container-008 skeleton-shimmer" />
          </div>
          <div className="pageskeletons__layout-028">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="pageskeletons__card-016"
              >
                <div className="pageskeletons__container-096 skeleton-shimmer" />
                <div className="pageskeletons__container-097">
                  <div className="pageskeletons__container-098 skeleton-shimmer" />
                  <div className="pageskeletons__container-099 skeleton-shimmer" />
                </div>
                <div className="pageskeletons__pill-010 skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Top Deals / Featured Products Carousel Skeleton */}
        <div className="pageskeletons__container-093">
          <div className="pageskeletons__layout-027">
            <div className="pageskeletons__layout-003">
              <div className="pageskeletons__container-094 skeleton-shimmer" />
              <div className="pageskeletons__container-100 skeleton-shimmer" />
            </div>
            <div className="pageskeletons__container-008 skeleton-shimmer" />
          </div>
          <div className="pageskeletons__layout-028">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="pageskeletons__card-017"
              >
                <div className="pageskeletons__container-101 skeleton-shimmer" />
                <div className="pageskeletons__container-097">
                  <div className="pageskeletons__container-102 skeleton-shimmer" />
                  <div className="pageskeletons__container-103 skeleton-shimmer" />
                </div>
                <div className="pageskeletons__layout-006">
                  <div className="pageskeletons__container-104 skeleton-shimmer" />
                  <div className="pageskeletons__container-105 skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Fresh Fruits & Vegetables Carousel Skeleton */}
        <div className="pageskeletons__container-093">
          <div className="pageskeletons__layout-027">
            <div className="pageskeletons__layout-003">
              <div className="pageskeletons__container-094 skeleton-shimmer" />
              <div className="pageskeletons__container-106 skeleton-shimmer" />
            </div>
            <div className="pageskeletons__container-008 skeleton-shimmer" />
          </div>
          <div className="pageskeletons__layout-028">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="pageskeletons__card-017"
              >
                <div className="pageskeletons__container-101 skeleton-shimmer" />
                <div className="pageskeletons__container-097">
                  <div className="pageskeletons__container-102 skeleton-shimmer" />
                  <div className="pageskeletons__container-103 skeleton-shimmer" />
                </div>
                <div className="pageskeletons__layout-006">
                  <div className="pageskeletons__container-104 skeleton-shimmer" />
                  <div className="pageskeletons__container-105 skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ── 3. MOBILE BOTTOM NAVIGATION BAR SKELETON (< 768px) ── */}
      <div className="pageskeletons__layout-029">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="pageskeletons__layout-030">
            <div className="pageskeletons__container-094 skeleton-shimmer" />
            <div className="pageskeletons__container-107 skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export const FullPageSkeleton = HomePageSkeleton;

export function SellerPortalSkeleton() {
  return (
    <div className="pageskeletons__container-108 animate-fade-in">
      {/* Top Header Shimmer */}
      <div className="pageskeletons__card-018">
        <div className="pageskeletons__container-109 skeleton-shimmer" />
        <div className="pageskeletons__layout-016">
          <div className="pageskeletons__pill-006 skeleton-shimmer" />
          <div className="pageskeletons__pill-011 skeleton-shimmer" />
        </div>
      </div>

      {/* 5 Summary Metric Cards Shimmer */}
      <div className="pageskeletons__grid-006">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="pageskeletons__card-019"
          >
            <div className="pageskeletons__layout-010">
              <div className="pageskeletons__container-110 skeleton-shimmer" />
              <div className="pageskeletons__container-111 skeleton-shimmer" />
            </div>
            <div className="pageskeletons__container-014">
              <div className="pageskeletons__container-112 skeleton-shimmer" />
              <div className="pageskeletons__container-113 skeleton-shimmer" />
            </div>
            <div className="pageskeletons__container-102 skeleton-shimmer" />
          </div>
        ))}
      </div>

      {/* Tab Filter Pills Shimmer */}
      <div className="pageskeletons__layout-031">
        {[90, 80, 85, 95, 100].map((w, i) => (
          <div
            key={i}
            className="pageskeletons__container-114 skeleton-shimmer"
            style={{ width: `${w}px` }}
          />
        ))}
      </div>

      {/* Main Table / Grid Content Shimmer */}
      <div className="pageskeletons__card-020">
        <div className="pageskeletons__container-115 skeleton-shimmer" />
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="pageskeletons__layout-032">
            <div className="pageskeletons__layout-016">
              <div className="pageskeletons__container-076 skeleton-shimmer" />
              <div className="pageskeletons__container-097">
                <div className="pageskeletons__container-060 skeleton-shimmer" />
                <div className="pageskeletons__container-116 skeleton-shimmer" />
              </div>
            </div>
            <div className="pageskeletons__container-064 skeleton-shimmer" />
            <div className="pageskeletons__pill-012 skeleton-shimmer" />
            <div className="pageskeletons__container-017 skeleton-shimmer" />
            <div className="pageskeletons__container-117 skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}




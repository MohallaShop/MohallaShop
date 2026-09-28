import assert from "node:assert";

function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function findNearbySavedAddress(currentLat, currentLon, savedAddresses, thresholdMeters = 200) {
  if (!savedAddresses || savedAddresses.length === 0) return null;
  let closest = null;
  for (const addr of savedAddresses) {
    let aLat = addr.latitude;
    let aLon = addr.longitude;
    if (aLat !== null && aLat !== undefined && aLon !== null && aLon !== undefined) {
      const dist = calculateHaversineDistance(currentLat, currentLon, aLat, aLon);
      if (dist <= thresholdMeters) {
        if (!closest || dist < closest.distanceMeters) {
          closest = { address: addr, distanceMeters: dist };
        }
      }
    }
  }
  return closest;
}

console.log("==================================================");
console.log("TESTING MOHALLAMART ADDRESS & PROXIMITY FLOW");
console.log("==================================================");

// 1. Haversine distance test
const homeLat = 26.5083;
const homeLon = 77.9968;

// Coordinate approx 60m away
const nearLat = 26.5088;
const nearLon = 77.9968;
const distanceNear = calculateHaversineDistance(homeLat, homeLon, nearLat, nearLon);
console.log(`✓ 1. Haversine distance calculated: ${distanceNear}m`);
assert(distanceNear > 40 && distanceNear < 80, `Expected distance around 55m, got ${distanceNear}m`);

// Coordinate approx 1.5km away
const farLat = 26.4950;
const farLon = 77.9940;
const distanceFar = calculateHaversineDistance(homeLat, homeLon, farLat, farLon);
console.log(`✓ 2. Far distance calculated: ${distanceFar}m`);
assert(distanceFar > 1000, `Expected distance > 1000m, got ${distanceFar}m`);

// 2. findNearbySavedAddress test
const mockAddresses = [
  {
    id: 1,
    tag: "Home",
    house: "Flat 402, Shivam Enclave",
    area: "Singhal Basti",
    city: "Morena",
    latitude: homeLat,
    longitude: homeLon,
  },
  {
    id: 2,
    tag: "Work",
    house: "Office 12, Commercial Complex",
    area: "Civil Lines",
    city: "Morena",
    latitude: 26.4947,
    longitude: 77.9940,
  },
];

// Test matching near Home (< 200m)
const nearHomeMatch = findNearbySavedAddress(nearLat, nearLon, mockAddresses, 200);
assert(nearHomeMatch !== null, "Should have found nearby Home address");
assert.strictEqual(nearHomeMatch.address.tag, "Home");
console.log(`✓ 3. Proximity Auto-Detection matched: ${nearHomeMatch.address.tag} (${nearHomeMatch.distanceMeters}m away)`);

// Test matching far away (> 200m)
const farMatch = findNearbySavedAddress(26.6000, 78.1000, mockAddresses, 200);
assert.strictEqual(farMatch, null, "Should NOT match any saved address when far away");
console.log("✓ 4. Far location correctly returned null (No false positive auto-selection)");

// 3. API Test: Create & Retrieve Address with Latitude, Longitude & Complete Address
const API_URL = "http://localhost:8787/api";
const testPayload = {
  userId: 1,
  receiver_name: "Bhanu Test",
  receiver_phone: "9876543210",
  complete_address: "3rd Floor, House 54, Block-B",
  area: "Singhal Basti",
  city: "Morena",
  state: "Madhya Pradesh",
  pincode: "476001",
  latitude: 26.5083,
  longitude: 77.9968,
  tag: "Home",
  is_default: true,
};

const saveRes = await fetch(`${API_URL}/addresses`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(testPayload),
});

assert(saveRes.ok, `Failed to save address: ${saveRes.status}`);
const saveData = await saveRes.json();
assert(saveData.address, "Response must contain saved address");
assert.strictEqual(saveData.address.receiver_name, "Bhanu Test");
assert.strictEqual(saveData.address.complete_address, "3rd Floor, House 54, Block-B");
assert(saveData.address.latitude !== null && saveData.address.latitude !== undefined, "Address must contain latitude");
assert(saveData.address.longitude !== null && saveData.address.longitude !== undefined, "Address must contain longitude");
console.log(`✓ 5. Address API successfully persisted GPS & Complete Address (ID: ${saveData.address.id})`);

// 4. Test Address Retrieval
const getRes = await fetch(`${API_URL}/addresses?userId=1`);
assert(getRes.ok, "Failed to fetch addresses");
const getData = await getRes.json();
assert(getData.addresses && getData.addresses.length > 0, "Addresses list must not be empty");
const retrieved = getData.addresses.find(a => a.id === saveData.address.id);
assert(retrieved, "Newly saved address must be in addresses list");
assert.strictEqual(retrieved.tag, "Home");
console.log("✓ 6. Address list verified with GPS & Receiver details");

// Cleanup test address
if (saveData.address.id) {
  await fetch(`${API_URL}/addresses/${saveData.address.id}?userId=1`, { method: "DELETE" });
  console.log(`✓ 7. Test address cleanup completed`);
}

console.log("==================================================");
console.log("ALL ADDRESS FLOW TESTS PASSED! ✓");
console.log("==================================================");

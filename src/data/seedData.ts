import type { DiscoveryMeta, JenkinsBuild, JenkinsStage, TestCase } from "../types/qa";

export const ENVIRONMENTS = [
  "Staging (QA-02)",
  "Pre-Prod Mirror",
  "Feature Branch Preview",
] as const;

export const DEFAULT_TARGET_URL = "https://staging-shop.veriflow.internal/checkout";

export const INITIAL_DISCOVERY: DiscoveryMeta = {
  endpoints: 18,
  elapsedSeconds: 1.8,
  lastGeneratedAt: "14:22:08 UTC",
};

export const INITIAL_TEST_CASES: TestCase[] = [
  {
    id: "TC-101",
    module: "Auth",
    subModule: "Session",
    title: "Verify OAuth2 token refresh on expired checkout session",
    status: "Passed",
    hasRestAssured: true,
    hasPlaywright: true,
    steps: [
      "Simulate expired JWT access token in browser storage.",
      "Click Proceed to Payment on /checkout.",
      "Confirm /api/v2/auth/refresh issues a new token without losing cart state.",
    ],
    raFile: "OAuthRefreshApiTest.java",
    raCode: `@Test
public void refreshExpiredTokenReturnsNewJwt() {
  given()
    .header("X-Refresh-Token", validRefreshToken)
  .when()
    .post("/api/v2/auth/refresh")
  .then()
    .statusCode(200)
    .body("accessToken", notNullValue());
}`,
    pwFile: "auth-refresh.spec.ts",
    pwCode: `import { test, expect } from '@playwright/test';

test('TC-101: silent token refresh on checkout', async ({ page }) => {
  await page.goto('/checkout');
  await page.getByRole('button', { name: 'Proceed to Payment' }).click();
  await expect(page).toHaveURL(/\\/checkout\\/payment/);
});`,
    raLastRun: "Last run: 200 OK · 118ms",
    pwLastRun: "Last run: Chromium · 1.42s",
    raDurationMs: 118,
    pwDurationMs: 1420,
    targetUrl: DEFAULT_TARGET_URL,
    environment: "Staging (QA-02)",
  },
  {
    id: "TC-102",
    module: "Checkout",
    subModule: "Pricing",
    title: "Validate cart total recalculation when applying SAVE20 promo code",
    status: "Passed",
    hasRestAssured: true,
    hasPlaywright: true,
    steps: [
      "Add SKU-409 ($120.00) to cart and open /checkout.",
      "Enter promo code SAVE20 and select Apply.",
      "Verify 20% discount (-$24.00) and updated total ($96.00).",
    ],
    raFile: "PromoCodeApiTest.java",
    raCode: `@Test
public void applyPromoCodeRecalculatesTotal() {
  given()
    .spec(authRequestSpec)
    .contentType(ContentType.JSON)
    .body("{\\"cartId\\":\\"c_891\\",\\"code\\":\\"SAVE20\\"}")
  .when()
    .post("/api/v2/cart/apply-promo")
  .then()
    .statusCode(200)
    .body("discountAmount", equalTo(24.00f))
    .body("grandTotal", equalTo(96.00f));
}`,
    pwFile: "checkout-promo.spec.ts",
    pwCode: `import { test, expect } from '@playwright/test';

test('TC-102: apply SAVE20 updates total', async ({ page }) => {
  await page.goto('/checkout');
  await page.getByLabel('Promo code').fill('SAVE20');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByTestId('discount-row')).toHaveText('-$24.00');
  await expect(page.getByTestId('grand-total')).toHaveText('$96.00');
});`,
    raLastRun: "Last run: 200 OK · 142ms",
    pwLastRun: "Last run: Chromium · 1.14s",
    raDurationMs: 142,
    pwDurationMs: 1140,
    targetUrl: DEFAULT_TARGET_URL,
    environment: "Staging (QA-02)",
  },
  {
    id: "TC-103",
    module: "Checkout",
    subModule: "Inventory",
    title: "Reject POST /api/v2/orders with 409 Conflict when SKU stock is zero",
    status: "AI Draft",
    hasRestAssured: true,
    hasPlaywright: false,
    steps: [
      "Seed SKU-912 with inventory_count = 0 in QA-02.",
      "Send POST /api/v2/orders with SKU-912.",
      "Verify HTTP 409 Conflict and OUT_OF_STOCK error code.",
    ],
    raFile: "OrderInventoryConflictTest.java",
    raCode: `@Test
public void rejectOrderWhenSkuOutOfStock() {
  given()
    .spec(authRequestSpec)
    .body("{\\"sku\\":\\"SKU-912\\",\\"qty\\":1}")
  .when()
    .post("/api/v2/orders")
  .then()
    .statusCode(409)
    .body("errorCode", equalTo("OUT_OF_STOCK"));
}`,
    pwFile: "checkout-out-of-stock.spec.ts",
    pwCode: `import { test, expect } from '@playwright/test';

test('TC-103: show out-of-stock alert', async ({ page }) => {
  await page.goto('/checkout');
  await page.getByRole('button', { name: 'Complete Order' }).click();
  await expect(page.getByRole('alert')).toContainText('Out of stock');
});`,
    raLastRun: "Last run: 409 Conflict · 94ms",
    pwLastRun: "Draft · Not linked",
    raDurationMs: 94,
    pwDurationMs: 980,
    targetUrl: DEFAULT_TARGET_URL,
    environment: "Staging (QA-02)",
  },
  {
    id: "TC-104",
    module: "Payment",
    subModule: "3DS Modal",
    title: "Verify 3D-Secure challenge iframe focus trap and error banner",
    status: "Failed",
    hasRestAssured: false,
    hasPlaywright: true,
    steps: [
      "Submit test Visa card requiring 3DS challenge.",
      "Tab through modal controls inside the 3DS iframe.",
      "Cancel challenge and confirm accessible error banner appears.",
    ],
    raFile: "ThreeDSChallengeApiTest.java",
    raCode: `@Test
public void threeDSChallengeReturnsRedirectUrl() {
  given()
    .spec(authRequestSpec)
    .body("{\\"cardToken\\":\\"tok_3ds_challenge\\"}")
  .when()
    .post("/api/v2/payments/authorize")
  .then()
    .statusCode(202)
    .body("challengeUrl", startsWith("https://"));
}`,
    pwFile: "payment-3ds-modal.spec.ts",
    pwCode: `import { test, expect } from '@playwright/test';

test('TC-104: 3DS iframe focus trap', async ({ page }) => {
  await page.goto('/checkout/payment');
  await page.getByRole('button', { name: 'Pay $96.00' }).click();
  const frame = page.frameLocator('#three-ds-frame');
  await expect(frame.getByRole('button', { name: 'Verify' })).toBeFocused();
});`,
    raLastRun: "Draft · Not linked",
    pwLastRun: "Failed: Timed out waiting for focus (5000ms)",
    raDurationMs: 165,
    pwDurationMs: 5000,
    targetUrl: DEFAULT_TARGET_URL,
    environment: "Staging (QA-02)",
  },
  {
    id: "TC-105",
    module: "Payment",
    subModule: "Idempotency",
    title: "Prevent duplicate charge on double-click of Complete Order button",
    status: "Passed",
    hasRestAssured: true,
    hasPlaywright: true,
    steps: [
      "Click Complete Order twice within 150ms.",
      "Verify button enters disabled state after first click.",
      "Confirm single POST /api/v2/payments/authorize with Idempotency-Key.",
    ],
    raFile: "PaymentIdempotencyTest.java",
    raCode: `@Test
public void duplicateIdempotencyKeyReturnsCachedReceipt() {
  given()
    .spec(authRequestSpec)
    .header("Idempotency-Key", "idem_409_abc")
  .when()
    .post("/api/v2/payments/authorize")
  .then()
    .statusCode(200)
    .body("replayed", equalTo(true));
}`,
    pwFile: "payment-double-click.spec.ts",
    pwCode: `import { test, expect } from '@playwright/test';

test('TC-105: prevent double-click charge', async ({ page }) => {
  await page.goto('/checkout/payment');
  const payBtn = page.getByRole('button', { name: 'Complete Order' });
  await payBtn.dblclick();
  await expect(payBtn).toBeDisabled();
});`,
    raLastRun: "Last run: 200 OK · 129ms",
    pwLastRun: "Last run: Chromium · 1.28s",
    raDurationMs: 129,
    pwDurationMs: 1280,
    targetUrl: DEFAULT_TARGET_URL,
    environment: "Staging (QA-02)",
  },
  {
    id: "TC-106",
    module: "Auth",
    subModule: "Guest Flow",
    title: "Persist guest cart items across login redirect back to /checkout",
    status: "AI Draft",
    hasRestAssured: false,
    hasPlaywright: true,
    steps: [
      "Add 2 items as an unauthenticated guest.",
      "Click Sign in to Checkout and complete login.",
      "Verify both items remain in /checkout summary.",
    ],
    raFile: "GuestCartMergeApiTest.java",
    raCode: `@Test
public void mergeGuestCartOnLogin() {
  given()
    .spec(authRequestSpec)
    .body("{\\"guestCartId\\":\\"g_772\\"}")
  .when()
    .post("/api/v2/cart/merge")
  .then()
    .statusCode(200)
    .body("itemCount", equalTo(2));
}`,
    pwFile: "guest-cart-merge.spec.ts",
    pwCode: `import { test, expect } from '@playwright/test';

test('TC-106: guest cart persists after login', async ({ page }) => {
  await page.goto('/checkout');
  await expect(page.getByTestId('cart-count')).toHaveText('2');
});`,
    raLastRun: "Draft · Not linked",
    pwLastRun: "Last run: Draft ready",
    raDurationMs: 112,
    pwDurationMs: 1090,
    targetUrl: DEFAULT_TARGET_URL,
    environment: "Staging (QA-02)",
  },
];

export const INITIAL_JENKINS_STAGES: JenkinsStage[] = [
  {
    id: "stage-ra",
    label: "Stage 1 · Maven Rest Assured API Suite",
    summary: "9/9 passed",
    status: "passed",
  },
  {
    id: "stage-pw",
    label: "Stage 2 · Playwright TypeScript Grid",
    summary: "13/14 passed",
    status: "failed",
  },
  {
    id: "stage-allure",
    label: "Stage 3 · Publish Allure & JUnit XML",
    summary: "Queued",
    status: "queued",
  },
];

export const INITIAL_JENKINS_BUILDS: JenkinsBuild[] = [
  {
    number: 482,
    branch: "main",
    timestamp: "14:22:08 UTC",
    status: "Ready",
    duration: "3m 18s",
    agent: "linux-playwright-04",
    apiPassed: 9,
    apiTotal: 9,
    uiPassed: 13,
    uiTotal: 14,
    triggeredBy: "Scheduled regression",
  },
  {
    number: 481,
    branch: "main",
    timestamp: "11:04:51 UTC",
    status: "Passed",
    duration: "3m 06s",
    agent: "linux-playwright-02",
    apiPassed: 9,
    apiTotal: 9,
    uiPassed: 14,
    uiTotal: 14,
    triggeredBy: "Merge PR #1284",
  },
  {
    number: 480,
    branch: "feat/promo-engine",
    timestamp: "09:40:12 UTC",
    status: "Failed",
    duration: "3m 41s",
    agent: "linux-playwright-04",
    apiPassed: 8,
    apiTotal: 9,
    uiPassed: 12,
    uiTotal: 14,
    triggeredBy: "Push commit 8b92f1a",
  },
  {
    number: 479,
    branch: "main",
    timestamp: "Yesterday · 19:15 UTC",
    status: "Passed",
    duration: "2m 59s",
    agent: "linux-playwright-01",
    apiPassed: 9,
    apiTotal: 9,
    uiPassed: 14,
    uiTotal: 14,
    triggeredBy: "Nightly QA sweep",
  },
];

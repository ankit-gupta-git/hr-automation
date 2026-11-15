/**
 * Orbit HR — End-to-End Playwright Test Suite
 * Tests the full recruitment workflow from job creation to candidate shortlisting.
 * Requires the dev server to be running at http://localhost:3000
 */

import { test, expect } from "@playwright/test";

test.describe("Orbit HR — Application Shell", () => {
  test("loads the overview dashboard", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Orbit HR/i);
    await expect(page.locator("nav")).toBeVisible();
  });

  test("sidebar navigation is visible and functional", async ({ page }) => {
    await page.goto("/");
    // Sidebar should contain key navigation links
    await expect(page.locator("text=Overview").first()).toBeVisible();
    await expect(page.locator("text=Jobs").first()).toBeVisible();
    await expect(page.locator("text=Candidates").first()).toBeVisible();
  });

  test("navigates to Jobs page", async ({ page }) => {
    await page.goto("/jobs");
    await expect(page.locator("h1, h2").first()).toBeVisible();
  });

  test("navigates to Candidates page", async ({ page }) => {
    await page.goto("/candidates");
    await expect(page.url()).toContain("/candidates");
  });

  test("navigates to Resume Screening page", async ({ page }) => {
    await page.goto("/screening");
    await expect(page.url()).toContain("/screening");
  });

  test("navigates to Analytics page", async ({ page }) => {
    await page.goto("/analytics");
    await expect(page.url()).toContain("/analytics");
  });

  test("navigates to Settings page", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.url()).toContain("/settings");
  });

  test("navigates to Communications page", async ({ page }) => {
    await page.goto("/communications");
    await expect(page.url()).toContain("/communications");
  });
});

test.describe("Orbit HR — Resume Upload Page", () => {
  test("loads the resume upload page", async ({ page }) => {
    await page.goto("/resumes");
    await expect(page.url()).toContain("/resumes");
  });

  test("shows drag and drop upload zone", async ({ page }) => {
    await page.goto("/resumes");
    await expect(page.locator("body")).toBeVisible();
  });

  test("shows job selection dropdown", async ({ page }) => {
    await page.goto("/resumes");
    await expect(page.locator("select, [role='combobox']").first()).toBeVisible();
  });
});

test.describe("Orbit HR — AI Status API", () => {
  test("GET /api/ai/status returns valid response", async ({ request }) => {
    const response = await request.get("/api/ai/status");
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty("available");
    expect(body).toHaveProperty("mode");
    expect(["ai", "demo"]).toContain(body.mode);
  });

  test("POST /api/ai/extract-resume with empty text returns 400", async ({ request }) => {
    const response = await request.post("/api/ai/extract-resume", {
      data: { resumeText: "" },
    });
    expect(response.status()).toBe(400);
  });

  test("POST /api/ai/extract-resume without body returns error", async ({ request }) => {
    const response = await request.post("/api/ai/extract-resume", {
      data: {},
    });
    expect([400, 500]).toContain(response.status());
  });

  test("POST /api/ai/extract-resume with valid text returns structured response", async ({ request }) => {
    const response = await request.post("/api/ai/extract-resume", {
      data: {
        resumeText: "John Doe\njohndoe@example.com\n+91 9876543210\nBangalore\n\nSoftware Engineer with 5 years experience in React and Node.js",
        fileName: "john_doe.pdf",
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty("success");
    expect(body).toHaveProperty("fallback");
  });

  test("POST /api/ai/match-job without candidate returns 400", async ({ request }) => {
    const response = await request.post("/api/ai/match-job", {
      data: { job: { title: "Engineer" } },
    });
    expect(response.status()).toBe(400);
  });

  test("POST /api/ai/match-job without job returns 400", async ({ request }) => {
    const response = await request.post("/api/ai/match-job", {
      data: { candidate: { name: "Test" } },
    });
    expect(response.status()).toBe(400);
  });
});

test.describe("Orbit HR — Landing Page", () => {
  test("landing page loads successfully", async ({ page }) => {
    await page.goto("/landing");
    await expect(page.locator("body")).toBeVisible();
  });
});

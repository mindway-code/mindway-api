import { describe, it, expect, jest } from "@jest/globals";
import request from "supertest";

const limiter = jest.fn((_req: unknown, _res: unknown, next: () => void) => next());
jest.unstable_mockModule("../../src/core/middlewares/rateLimit.middleware.js", () => ({ default: limiter }));
const { createApp } = await import("../../src/infra/http/app.js");

describe("Render health probes", () => {
  it("returns success without authentication or consuming the application rate limit", async () => {
    limiter.mockClear();
    const app = createApp();
    for (let index = 0; index < 3; index++) {
      const response = await request(app).get("/api/health").expect(200);
      expect(response.body.success).toBe(true);
    }
    expect(limiter).not.toHaveBeenCalled();
  });
});

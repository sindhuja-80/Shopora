import { AxiosHeaders, type AxiosAdapter } from "axios";
import http from "./http";
import { clearAuth, getAuthRole, getAuthToken, storeAuth } from "./authStorage";

const successfulAdapter = (
  capture: (config: Parameters<AxiosAdapter>[0]) => void
): AxiosAdapter =>
  async (config) => {
    capture(config);
    return {
      data: {},
      status: 200,
      statusText: "OK",
      headers: new AxiosHeaders(),
      config,
    };
  };

describe("HTTP authentication", () => {
  beforeEach(() => {
    clearAuth();
  });

  it("does not send a saved token to public product endpoints", async () => {
    storeAuth("old-token", "ROLE_CUSTOMER");
    let authorization: unknown;

    await http.get("/products", {
      adapter: successfulAdapter((config) => {
        authorization = config.headers.get("Authorization");
      }),
    });

    expect(authorization).toBeUndefined();
  });

  it("keeps public home category requests free of stale tokens", async () => {
    storeAuth("old-token", "ROLE_CUSTOMER");
    let authorization: unknown;

    await http.get("/home/categories", {
      adapter: successfulAdapter((config) => {
        authorization = config.headers.get("Authorization");
      }),
    });

    expect(authorization).toBeUndefined();
  });

  it("authenticates admin category creation without making category reads private", async () => {
    storeAuth("admin-token", "ROLE_ADMIN");
    let authorization: unknown;

    await http.post("/home/categories", [], {
      adapter: successfulAdapter((config) => {
        authorization = config.headers.get("Authorization");
      }),
    });

    expect(authorization).toBe("Bearer admin-token");
  });

  it("attaches a saved token to customer API endpoints", async () => {
    storeAuth("customer-token", "ROLE_CUSTOMER");
    let authorization: unknown;

    await http.get("/api/cart", {
      adapter: successfulAdapter((config) => {
        authorization = config.headers.get("Authorization");
      }),
    });

    expect(authorization).toBe("Bearer customer-token");
  });

  it("keeps product review reads public but authenticates review submissions", async () => {
    let readAuthorization: unknown;
    await http.get("/api/products/302/reviews", {
      adapter: successfulAdapter((config) => {
        readAuthorization = config.headers.get("Authorization");
      }),
    });
    expect(readAuthorization).toBeUndefined();

    storeAuth("customer-token", "ROLE_CUSTOMER");
    let writeAuthorization: unknown;
    await http.post(
      "/api/products/302/reviews",
      { reviewText: "Good", reviewRating: 5 },
      {
        adapter: successfulAdapter((config) => {
          writeAuthorization = config.headers.get("Authorization");
        }),
      }
    );
    expect(writeAuthorization).toBe("Bearer customer-token");
  });

  it("clears a rejected session token", async () => {
    storeAuth("expired-token", "ROLE_CUSTOMER");
    const adapter: AxiosAdapter = (config) =>
      Promise.reject({
        config,
        response: { status: 401, data: { message: "Invalid JWT token" } },
        isAxiosError: true,
        message: "Request failed with status code 401",
      });

    await expect(http.get("/api/cart", { adapter })).rejects.toMatchObject({
      message: "Your session has expired. Please sign in again.",
    });
    expect(getAuthToken()).toBeNull();
    expect(getAuthRole()).toBeNull();
  });

  it("shows a clear message when OTP email delivery is unavailable", async () => {
    const adapter: AxiosAdapter = (config) =>
      Promise.reject({
        config,
        response: {
          status: 503,
          data: {
            message:
              "Email delivery is unavailable. Check the mail server configuration and try again.",
          },
        },
        isAxiosError: true,
        message: "Request failed with status code 503",
      });

    await expect(
      http.post("/auth/sent/login-signup-otp", {}, { adapter })
    ).rejects.toMatchObject({
      message:
        "Email delivery is unavailable. Check the mail server configuration and try again.",
    });
  });
});

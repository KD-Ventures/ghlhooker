import { describe, it, expect } from "vitest";
import { checkHostAllowed } from "./ssrf";

describe("checkHostAllowed", () => {
  it("allows a normal public https host", () => {
    expect(checkHostAllowed("https://services.leadconnectorhq.com/hooks/x").allowed).toBe(true);
  });

  it("blocks localhost", () => {
    expect(checkHostAllowed("http://localhost:3000/x").allowed).toBe(false);
  });

  it("blocks 127.0.0.1", () => {
    expect(checkHostAllowed("http://127.0.0.1/x").allowed).toBe(false);
  });

  it("blocks private 10.x / 192.168.x / 172.16-31.x ranges", () => {
    expect(checkHostAllowed("http://10.0.0.5/x").allowed).toBe(false);
    expect(checkHostAllowed("http://192.168.1.1/x").allowed).toBe(false);
    expect(checkHostAllowed("http://172.16.0.1/x").allowed).toBe(false);
    expect(checkHostAllowed("http://172.31.255.255/x").allowed).toBe(false);
  });

  it("allows public 172.x outside the private block", () => {
    expect(checkHostAllowed("http://172.15.0.1/x").allowed).toBe(true);
    expect(checkHostAllowed("http://172.32.0.1/x").allowed).toBe(true);
  });

  it("blocks the cloud metadata address 169.254.169.254", () => {
    expect(checkHostAllowed("http://169.254.169.254/latest/meta-data").allowed).toBe(false);
  });

  it("blocks IPv6 loopback and unique-local", () => {
    expect(checkHostAllowed("http://[::1]/x").allowed).toBe(false);
    expect(checkHostAllowed("http://[fd00::1]/x").allowed).toBe(false);
  });

  it("blocks *.internal and *.localhost hostnames", () => {
    expect(checkHostAllowed("http://metadata.internal/x").allowed).toBe(false);
    expect(checkHostAllowed("http://foo.localhost/x").allowed).toBe(false);
  });

  it("rejects non-http protocols", () => {
    expect(checkHostAllowed("file:///etc/passwd").allowed).toBe(false);
  });

  it("rejects malformed URLs", () => {
    expect(checkHostAllowed("not a url").allowed).toBe(false);
  });
});

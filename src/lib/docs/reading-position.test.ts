/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it } from "vitest";
import { parsePosition, readStoredPosition, writePosition } from "@/lib/docs/reading-position";

beforeEach(() => window.localStorage.clear());

describe("reading position", () => {
  it("round-trips the scroll coordinate through storage, one entry per guide", () => {
    writePosition("ssh-git", { y: 2480 });

    expect(parsePosition(readStoredPosition("ssh-git"))).toEqual({ y: 2480 });
    expect(readStoredPosition("xcode-setup")).toBeNull();
  });

  it("reads anything malformed, or saved by section, as nothing saved", () => {
    expect(parsePosition("not json")).toBeNull();
    expect(parsePosition('{"section":"agent","offset":240}')).toBeNull();
    expect(parsePosition(null)).toBeNull();
  });

  it("never reads a negative or fractional coordinate", () => {
    expect(parsePosition('{"y":-50}')).toEqual({ y: 0 });
    expect(parsePosition('{"y":120.6}')).toEqual({ y: 121 });
  });
});

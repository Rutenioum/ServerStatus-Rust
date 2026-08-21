import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("links to the fork repository", () => {
    const html = renderToStaticMarkup(<Footer />);
    expect(html).toContain('href="https://github.com/Rutenioum/ServerStatus-Rust"');
    expect(html).not.toContain("github.com/zdz/ServerStatus-Rust");
  });
});

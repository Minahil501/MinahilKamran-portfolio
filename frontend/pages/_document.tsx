// Empty stub — this project is pure App Router (no other files under
// pages/). Next 14.2.13 has a build bug where a custom app/error.tsx makes
// its internal 500-page prerendering step look for pages/_document even in
// an App-Router-only project ("Cannot find module for page: /_document");
// this stub exists solely to satisfy that lookup so `next build` succeeds.
import Document, { Html, Head, Main, NextScript } from "next/document";

export default class AppDocument extends Document {
  render() {
    return (
      <Html>
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

import { ARTICLES } from "../catalog/articles.js";
import { createMockPangramClient } from "../pangram/client.js";
import { createQuoter } from "../seller/quote.js";
import { reportAsText } from "../buyer/report.js";

const quoter = createQuoter({ analyzer: createMockPangramClient() });

for (const article of ARTICLES) {
  const quote = await quoter.quote(article);
  console.log("\n===", article.title, "===");
  console.log("HTTP", quote.status, quote.priceUsdc, quote.currency);
  console.log(reportAsText(quote.buyerReport));
}

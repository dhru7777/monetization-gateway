/**
 * Demo catalog. Paths are relative. The live host is SITE_ORIGIN / Netlify, not hardcoded here.
 */
export const ARTICLES = [
  {
    id: "double-spend",
    path: "/2023/01/07/Understanding-Double-Spending-and-Preventing-Attacks-in-Cryptocurrency.html",
    title: "Understanding Double Spending and Preventing Attacks in Cryptocurrency",
    text: `When currency is used twice for the same purpose at the same time, it is referred to as double-spending. In the context of cryptocurrencies like Bitcoin and Ethereum, double-spending occurs when transaction information within a blockchain is manipulated under certain conditions. This can lead to several types of attacks.

A 51% attack occurs when an attacker gains control of more than 51% of the mining power in a blockchain. With this majority, the attacker can reverse transactions, halt confirmations, and rewrite recent history. It is expensive in practice because it requires sustained hash power.

A Finney attack is narrower: the attacker pre-mines a conflicting transaction, spends the first version with a merchant who accepts zero-confirmations, then releases the pre-mined block. Merchants who wait for one confirmation are mostly outside this trick. These notes come from working through the attack list, not from a generic explainer template.`,
  },
  {
    id: "websockets",
    path: "/2024/03/15/Top-Crypto-WebSocket-APIs-for-Real-Time-Blockchain-Data.html",
    title: "Top Crypto WebSocket APIs for Real-Time Blockchain Data",
    text: `I first wrote this piece during my time at Bitquery in early 2024. We published it on Coinmonks, the original link later returned a 410, and a Chinese translation quietly collected thousands of reads. This rewrite exists so the article has a canonical home on my own site.

In crypto, information only matters if it arrives on time. Prices move in seconds, liquidity shifts across venues, and on-chain events like liquidations can cascade. WebSockets are still the practical way to stream that data: a long-lived, bidirectional channel instead of polling REST every few hundred milliseconds.

That origin story, the 410, and the translation traffic are the kind of specifics a language model does not invent unless it is copying this page.`,
  },
  {
    id: "slop-explainer",
    path: "/demo/ai-slop-explainer.html",
    title: "A Friendly Introduction to Blockchain in Today's Fast-Paced World",
    text: `In today's fast-paced world, blockchain technology is revolutionizing the way we think about data, trust, and digital interaction. As an AI language model would put it, blockchain is a distributed ledger that enables secure, transparent, and immutable record-keeping across a network of computers.

At a high level, it is important to note that blockchain can be leveraged to unlock value for enterprises, startups, and everyday users alike. By harnessing the power of decentralization, organizations can streamline processes, enhance security, and foster innovation. In conclusion, blockchain is not just a trend — it is a paradigm shift that will continue to shape the future of technology.`,
  },
];

export function findArticle(pathOrId) {
  const key = decodeURIComponent(String(pathOrId || "")).replace(/\/+$/, "");
  return (
    ARTICLES.find((a) => a.id === key || a.path === key || a.path === `/${key}`) ?? null
  );
}

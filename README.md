# Rate Limiter From Scratch (FAANG Edition) 🛡️

A comprehensive implementation of the four most common distributed rate-limiting algorithms. This project demonstrates deep understanding of distributed systems, atomicity, and algorithm tradeoffs.

## 🧠 Algorithms Implemented

1.  **Token Bucket**: Allows for bursts of traffic while maintaining a steady refill rate. Ideal for typical API workloads.
2.  **Leaky Bucket**: Forces a strictly consistent output rate, effectively smoothing out bursts.
3.  **Fixed Window**: Divides time into slices (e.g., 1 minute). Simple but suffers from boundary spikes.
4.  **Sliding Window Log**: The most accurate method; tracks timestamps for every request to provide precise filtering.

## 🏗️ Architectural Technicalities

-   **Distributed Consistency**: Uses **Redis Lua Scripts** to ensure that "Read-Modify-Write" cycles are atomic. This prevents race conditions where multiple API nodes might allow more requests than configured.
-   **Low Latency**: Evaluations happen in-memory within Redis, typically taking < 1ms.
-   **Memory Efficient**: Implements automatic TTL (Time-To-Live) on keys to prevent memory leaks from inactive users.

## 🚀 FAANG Interview Talking Points

-   **Which algorithm to use?**: Token Bucket for user APIs (allows bursts), Leaky Bucket for processing queues (steady flow).
-   **Race Conditions**: Explain why standard Redis `INCR` + `EXPIRE` has a window where it fails, and how Lua scripts solve it.
-   **Scale**: How to handle a rate limiter that itself becomes a bottleneck (Redis cluster + local caching).
-   **Multi-Tier Limited**: Implementing broad global limits vs granular endpoint-specific limits.

## 🧪 Quick Run
1. Ensure Redis is running (`docker run -d -p 6379:6379 redis`)
2. `npm install`
3. `npm run dev` (Runs the example simulation)

---
Built by **Dilip Suthar**

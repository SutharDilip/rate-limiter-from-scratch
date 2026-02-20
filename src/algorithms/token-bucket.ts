import Redis from 'ioredis';

/**
 * Token Bucket Algorithm
 * Allows for bursts up to the capacity while maintaining a steady average rate.
 * Uses a Redis Lua script for atomicity to prevent race conditions in distributed systems.
 */
export class TokenBucket {
    constructor(
        private redis: Redis,
        private keyNamespace: string = 'rl:tb:'
    ) { }

    async allowRequest(id: string, capacity: number, refillRate: number): Promise<boolean> {
        const key = `${this.keyNamespace}${id}`;
        const now = Date.now();

        // Lua script: Refill tokens based on time passed, then consume 1 if available
        const script = `
      local key = KEYS[1]
      local capacity = tonumber(ARGV[1])
      local refill_rate = tonumber(ARGV[2])
      local now = tonumber(ARGV[3])
      
      local state = redis.call('HMGET', key, 'tokens', 'last_refill')
      local tokens = tonumber(state[1]) or capacity
      local last_refill = tonumber(state[2]) or now
      
      -- Refill tokens
      local time_passed = now - last_refill
      local new_tokens = tokens + (time_passed * (refill_rate / 1000))
      tokens = math.min(capacity, new_tokens)
      
      local allowed = false
      if tokens >= 1 then
        tokens = tokens - 1
        allowed = true
      end
      
      redis.call('HMSET', key, 'tokens', tokens, 'last_refill', now)
      redis.call('PEXPIRE', key, 60000) -- Clean up after 1 minute of inactivity
      
      return allowed and 1 or 0
    `;

        const result = await this.redis.eval(script, 1, key, capacity, refillRate, now);
        return result === 1;
    }
}

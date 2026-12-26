import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  // Don't let `next dev` write an AGENTS.md file
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default config

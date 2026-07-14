'use client'

import { motion } from 'framer-motion'
import { Shield, Key, Activity, Lock } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-surface to-background">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      </div>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <Shield className="w-12 h-12 text-primary" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              NexusGuard
            </h1>
          </div>
          
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Zero-Knowledge API Key Management with Real-Time Token Tracking
          </p>

          <div className="flex gap-4 justify-center">
            <motion.a
              href="/dashboard"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 bg-primary/20 border border-primary/50 rounded-lg text-primary font-semibold hover:bg-primary/30 transition-colors"
            >
              Launch Dashboard
            </motion.a>
            <motion.a
              href="/login"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 bg-surface-light border border-gray-700 rounded-lg font-semibold hover:border-gray-500 transition-colors"
            >
              Sign In
            </motion.a>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid md:grid-cols-3 gap-6 mt-20"
        >
          <FeatureCard
            icon={<Lock className="w-8 h-8 text-primary" />}
            title="Zero-Knowledge Security"
            description="AES-256-GCM encryption ensures API keys are never visible in plaintext, even to admins."
          />
          <FeatureCard
            icon={<Key className="w-8 h-8 text-secondary" />}
            title="Multi-Provider Support"
            description="Manage keys for OpenAI, Anthropic, Google Gemini, Azure, and AWS Bedrock from one dashboard."
          />
          <FeatureCard
            icon={<Activity className="w-8 h-8 text-accent" />}
            title="Real-Time Analytics"
            description="Live token usage tracking with predictive forecasts and custom alerts."
          />
        </motion.div>
      </div>
    </main>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="p-6 bg-surface/50 backdrop-blur-xl border border-white/10 rounded-xl hover:border-primary/30 transition-colors"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </motion.div>
  )
}

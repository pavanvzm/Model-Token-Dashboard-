'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-[#0f0f1a] to-background">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-neon-purple rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-neon-blue rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute top-40 left-40 w-80 h-80 bg-neon-green rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-16">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-neon-blue via-neon-purple to-neon-green bg-clip-text text-transparent">
            NexusGuard
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Secure API Token Dashboard with Zero-Knowledge Architecture
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/login"
              className="px-8 py-3 bg-neon-blue text-background font-semibold rounded-lg hover:shadow-lg hover:shadow-neon-blue/50 transition-all duration-300"
            >
              Get Started
            </Link>
            <a
              href="https://github.com/pavanvzm/Model-Token-Dashboard-"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 border border-neon-purple text-neon-purple font-semibold rounded-lg hover:bg-neon-purple/10 transition-all duration-300"
            >
              View on GitHub
            </a>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid md:grid-cols-3 gap-8 mb-20"
        >
          {[
            {
              title: 'Zero-Knowledge Security',
              description: 'API keys encrypted with AES-256-GCM. Never visible in plaintext.',
              icon: '🔐',
            },
            {
              title: 'Real-Time Analytics',
              description: 'Live token usage tracking with predictive insights.',
              icon: '📊',
            },
            {
              title: 'Multi-Provider Support',
              description: 'OpenAI, Anthropic, Google Gemini, Azure, AWS Bedrock.',
              icon: '🚀',
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              className="p-6 rounded-xl bg-glass backdrop-blur-md border border-white/10 hover:border-neon-blue/50 transition-all duration-300"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2 text-neon-blue">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Tech Stack */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center"
        >
          <h2 className="text-2xl font-semibold mb-8 text-neon-purple">Built With Modern Tech</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'Redis', 'Docker'].map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 bg-glass backdrop-blur-sm rounded-full border border-white/10 text-sm text-gray-300"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </main>
  );
}

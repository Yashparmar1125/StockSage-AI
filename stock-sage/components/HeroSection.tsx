'use client'

import { motion } from 'framer-motion'
import { Sparkles, Brain, Zap, Shield, Target, Play, ArrowRight } from 'lucide-react'
import Container from './ui/Container'
import Section from './ui/Section'
import Button from './ui/Button'

export default function HeroSection() {
  return (
    <Section spacing="lg" className="text-center">
      <Container size="lg">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full border border-cyan-500/30 mb-8"
        >
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <span className="text-sm font-semibold text-cyan-300">Powered by Advanced AI</span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 leading-tight"
        >
          Predict Stock Trends
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-lg sm:text-xl text-gray-300 max-w-xl mx-auto leading-relaxed mb-8"
        >
          Get accurate stock predictions powered by advanced machine learning algorithms.
          <br />
          <span className="text-cyan-400 font-semibold">Make informed investment decisions</span> with StockSage AI.
        </motion.p>
        
        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-wrap justify-center gap-3 mb-8"
        >
          {[
            { icon: Brain, text: "AI-Powered", color: "text-purple-400", bg: "from-purple-500/20 to-pink-500/20" },
            { icon: Zap, text: "Real-time", color: "text-yellow-400", bg: "from-yellow-500/20 to-orange-500/20" },
            { icon: Shield, text: "Secure", color: "text-green-400", bg: "from-green-500/20 to-emerald-500/20" },
            { icon: Target, text: "Accurate", color: "text-red-400", bg: "from-red-500/20 to-pink-500/20" }
          ].map(({ icon: Icon, text, color, bg }, index) => (
            <motion.div
              key={text}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
              className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${bg} rounded-full border border-white/10 backdrop-blur-sm hover:scale-105 transition-transform duration-300`}
            >
              <Icon className={`w-4 h-4 ${color}`} />
              <span className="text-sm font-medium text-gray-300">{text}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <Button 
            size="lg" 
            variant="gradient"
            icon={<Play className="w-5 h-5" />}
            className="px-8 py-4 text-lg shadow-2xl shadow-purple-500/25"
          >
            Start Predicting
          </Button>
          <Button 
            size="lg" 
            variant="glass"
            icon={<ArrowRight className="w-5 h-5" />}
            className="px-8 py-4 text-lg"
          >
            Learn More
          </Button>
        </motion.div>
      </Container>
    </Section>
  )
}

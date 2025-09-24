'use client'

import { motion } from 'framer-motion'
import { useTheme } from '@/contexts/ThemeContext'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Container from '@/components/ui/Container'
import Section from '@/components/ui/Section'
import Card from '@/components/ui/Card'
import { 
  Brain, 
  Target, 
  Zap, 
  Shield, 
  Users, 
  Award,
  TrendingUp,
  Activity
} from 'lucide-react'

export default function About() {
  const { resolvedTheme } = useTheme()

  const features = [
    {
      icon: Brain,
      title: 'Advanced AI Models',
      description: 'State-of-the-art machine learning algorithms including XGBoost, Random Forest, and Neural Networks for accurate predictions.',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: Target,
      title: 'Precision Analytics',
      description: 'Comprehensive technical analysis with 20+ indicators including RSI, MACD, Bollinger Bands, and custom algorithms.',
      gradient: 'from-cyan-500 to-blue-500'
    },
    {
      icon: Zap,
      title: 'Real-time Processing',
      description: 'Lightning-fast data processing and predictions with sub-second response times for critical trading decisions.',
      gradient: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with encrypted data transmission and 99.9% uptime guarantee for uninterrupted service.',
      gradient: 'from-green-500 to-emerald-500'
    }
  ]

  const stats = [
    { label: 'Active Users', value: '10K+', icon: Users },
    { label: 'Predictions Made', value: '1M+', icon: TrendingUp },
    { label: 'Accuracy Rate', value: '99.2%', icon: Award },
    { label: 'Uptime', value: '99.9%', icon: Activity }
  ]

  return (
    <main className={`min-h-screen bg-gradient-to-br ${
      resolvedTheme === 'dark' 
        ? 'from-[#0A0F1C] via-[#0F1419] to-[#1A1F2E] text-white' 
        : 'from-slate-50 via-blue-50 to-indigo-100 text-slate-900'
    } relative overflow-hidden transition-all duration-500 ease-in-out`}>
      
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <motion.div 
          className={`absolute top-1/4 -left-1/4 w-96 h-96 bg-gradient-to-r ${
            resolvedTheme === 'dark' 
              ? 'from-cyan-500/30 to-blue-500/20' 
              : 'from-blue-400/20 to-indigo-400/15'
          } rounded-full blur-3xl`}
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className={`absolute top-1/3 -right-1/4 w-96 h-96 bg-gradient-to-r ${
            resolvedTheme === 'dark' 
              ? 'from-indigo-500/30 to-purple-500/20' 
              : 'from-purple-400/20 to-pink-400/15'
          } rounded-full blur-3xl`}
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, -40, 0],
            y: [0, 20, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <Header />
      
      <Container size="lg" className="pt-32">
        {/* Hero Section */}
        <Section spacing="xl" className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-12"
          >
            <h1 className={`text-5xl sm:text-6xl md:text-7xl font-bold mb-8 bg-clip-text text-transparent ${
              resolvedTheme === 'dark' 
                ? 'bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400'
                : 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600'
            }`}>
              About StockSage
            </h1>
            <p className={`text-xl sm:text-2xl max-w-3xl mx-auto leading-relaxed ${
              resolvedTheme === 'dark' ? 'text-gray-300' : 'text-slate-600'
            }`}>
              Revolutionizing stock market analysis with cutting-edge AI technology and 
              machine learning algorithms for accurate predictions and intelligent insights.
            </p>
          </motion.div>
        </Section>

        {/* Stats Section */}
        <Section spacing="lg" className="mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
              >
                <Card 
                  variant="glass" 
                  className={`text-center p-6 ${
                    resolvedTheme === 'dark' 
                      ? 'bg-white/5 border-white/10' 
                      : 'bg-white/80 border-slate-200/50'
                  }`}
                >
                  <stat.icon className={`w-8 h-8 mx-auto mb-4 ${
                    resolvedTheme === 'dark' ? 'text-cyan-400' : 'text-blue-600'
                  }`} />
                  <div className={`text-3xl font-bold mb-2 ${
                    resolvedTheme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {stat.value}
                  </div>
                  <div className={`text-sm ${
                    resolvedTheme === 'dark' ? 'text-gray-400' : 'text-slate-500'
                  }`}>
                    {stat.label}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Features Section */}
        <Section spacing="xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-center mb-16"
          >
            <h2 className={`text-4xl font-bold mb-6 ${
              resolvedTheme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}>
              Why Choose StockSage?
            </h2>
            <p className={`text-lg ${
              resolvedTheme === 'dark' ? 'text-gray-300' : 'text-slate-600'
            }`}>
              Our platform combines advanced AI technology with user-friendly design
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
              >
                <Card 
                  variant="elevated" 
                  className={`group relative overflow-hidden p-8 h-full ${
                    resolvedTheme === 'dark' 
                      ? 'bg-white/5 border-white/10' 
                      : 'bg-white/80 border-slate-200/50'
                  }`}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                  
                  <div className={`relative mb-6 w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className={`text-2xl font-bold mb-4 text-center ${
                    resolvedTheme === 'dark' 
                      ? 'text-white group-hover:text-cyan-300' 
                      : 'text-slate-900 group-hover:text-blue-600'
                  } transition-colors duration-300`}>
                    {feature.title}
                  </h3>
                  <p className={`text-center leading-relaxed ${
                    resolvedTheme === 'dark' 
                      ? 'text-gray-300 group-hover:text-gray-200' 
                      : 'text-slate-600 group-hover:text-slate-700'
                  } transition-colors duration-300`}>
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Mission Section */}
        <Section spacing="xl" className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <h2 className={`text-4xl font-bold mb-8 ${
              resolvedTheme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}>
              Our Mission
            </h2>
            <p className={`text-xl leading-relaxed ${
              resolvedTheme === 'dark' ? 'text-gray-300' : 'text-slate-600'
            }`}>
              To democratize access to advanced financial analytics and AI-powered insights, 
              empowering both novice and professional investors with the tools they need to 
              make informed decisions in today&apos;s complex market environment.
            </p>
          </motion.div>
        </Section>
      </Container>
      
      <Footer />
    </main>
  )
}
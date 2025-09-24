import { 
  Github, 
  Linkedin, 
  Instagram, 
  Twitter, 
  Mail, 
  Heart, 
  ArrowUp,
  ExternalLink,
  Star,
  TrendingUp,
  BarChart3,
  PieChart,
  User,
  Settings,
  HelpCircle,
  Shield,
  Zap
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Container from './ui/Container'
import { useState, useEffect } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

export default function Footer() {
  const [currentYear, setCurrentYear] = useState(2024)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const { resolvedTheme } = useTheme()
  
  useEffect(() => {
    setCurrentYear(new Date().getFullYear())
    
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 500)
    }
    
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  
  const socialLinks = [
    { icon: Github, href: 'https://github.com/Yashparmar1125', label: 'GitHub', color: 'hover:text-gray-300' },
    { icon: Twitter, href: 'https://twitter.com', label: 'Twitter', color: 'hover:text-blue-400' },
    { icon: Linkedin, href: 'https://www.linkedin.com/in/yashparmar1125/', label: 'LinkedIn', color: 'hover:text-blue-500' },
    { icon: Instagram, href: 'https://www.instagram.com/Yash11_25/', label: 'Instagram', color: 'hover:text-pink-400' },
    { icon: Mail, href: 'mailto:contact@stocksage.ai', label: 'Email', color: 'hover:text-red-400' }
  ]

  const footerSections = [
    {
      title: 'Product',
      links: [
        { name: 'Stock Predictions', href: '#predictions', icon: TrendingUp },
        { name: 'Portfolio Manager', href: '#portfolio', icon: PieChart },
        { name: 'Analytics Dashboard', href: '#analytics', icon: BarChart3 },
        { name: 'Advanced AI Models', href: '#ai-models', icon: Zap }
      ]
    },
    {
      title: 'Company',
      links: [
        { name: 'About Us', href: '/about', icon: User },
        { name: 'Careers', href: '/careers', icon: Star },
        { name: 'Press', href: '/press', icon: ExternalLink },
        { name: 'Contact', href: '/contact', icon: Mail }
      ]
    },
    {
      title: 'Support',
      links: [
        { name: 'Help Center', href: '/help', icon: HelpCircle },
        { name: 'Documentation', href: '/docs', icon: ExternalLink },
        { name: 'API Reference', href: '/api', icon: Settings },
        { name: 'Status', href: '/status', icon: Shield }
      ]
    }
  ]

  return (
    <>
      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-50 p-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-2xl shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300"
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowUp className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      <footer className={`relative w-full border-t mt-24 overflow-hidden min-h-[400px] ${
        resolvedTheme === 'dark' 
          ? 'bg-gradient-to-br from-[#0A0F1C] via-[#0F1419] to-[#1A1F2E] border-white/[0.08]' 
          : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 border-slate-200/50'
      }`}>
        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-full blur-3xl" />
        </div>

        <Container size="lg" className="py-16">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
            {/* Brand Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-1"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                  <span className="text-xl font-bold text-white">S</span>
                </div>
                <div>
                  <h3 className={`text-2xl font-bold ${
                    resolvedTheme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>StockSage</h3>
                  <p className={`text-sm ${
                    resolvedTheme === 'dark' ? 'text-gray-400' : 'text-slate-500'
                  }`}>AI-Powered Predictions</p>
                </div>
              </div>
              
              <p className={`mb-6 leading-relaxed ${
                resolvedTheme === 'dark' ? 'text-gray-300' : 'text-slate-600'
              }`}>
                Advanced machine learning platform for accurate stock predictions and intelligent portfolio management.
              </p>
              
              {/* Social Links */}
              <div className="flex items-center space-x-3">
                {socialLinks.map((social, index) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 ${social.color} transition-all duration-300 hover:bg-white/10 hover:border-white/20`}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    title={social.label}
                  >
                    <social.icon className="w-5 h-5" />
                  </motion.a>
                ))}
              </div>
            </motion.div>

            {/* Footer Sections */}
            {footerSections.map((section, sectionIndex) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 + sectionIndex * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <h4 className="text-lg font-semibold text-white mb-6">{section.title}</h4>
                <ul className="space-y-4">
                  {section.links.map((link, linkIndex) => (
                    <motion.li
                      key={link.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + sectionIndex * 0.1 + linkIndex * 0.05 }}
                    >
                      <a
                        href={link.href}
                        className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors duration-300 group"
                      >
                        <link.icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        <span>{link.name}</span>
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          {/* Newsletter Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-12"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">Stay Updated</h3>
                <p className="text-gray-300">Get the latest market insights and AI predictions delivered to your inbox.</p>
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 md:w-80 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition-colors"
                />
                <motion.button
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Subscribe
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Bottom Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="pt-8 border-t border-white/10"
          >
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-2 text-gray-400">
                <span>© {currentYear} StockSage AI. All rights reserved.</span>
                <span className="hidden md:inline">•</span>
                <span className="hidden md:inline">Built with</span>
                <Heart className="w-4 h-4 text-red-500" />
                <span className="hidden md:inline">for traders and investors</span>
              </div>
              
              <div className="flex items-center gap-6 text-sm">
                <a href="/privacy" className="text-gray-400 hover:text-white transition-colors">
                  Privacy Policy
                </a>
                <a href="/terms" className="text-gray-400 hover:text-white transition-colors">
                  Terms of Service
                </a>
                <a href="/cookies" className="text-gray-400 hover:text-white transition-colors">
                  Cookie Policy
                </a>
              </div>
            </div>
          </motion.div>
        </Container>
      </footer>
    </>
  )
}


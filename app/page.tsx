"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, useTransform, useScroll, useMotionValue, useSpring } from "framer-motion";
import Link from "next/link";

const FormBuilderLanding = () => {
  const user = null; // Set to true to test authenticated state
  
  return (
    <div className="bg-black text-white">
      <ModernHero user={user} />
      <GridFeatures />
      <InteractiveShowcase />
      <TestimonialsMarquee />
      <FinalCTA user={user} />
    </div>
  );
};

// Spotlight Button Component
const SpotlightButton = ({ children, onClick, className = "" }) => {
  const btnRef = useRef(null);
  const spanRef = useRef(null);
  
  useEffect(() => {
    const handleMouseMove = (e) => {
      const { width } = e.target.getBoundingClientRect();
      const offset = e.offsetX;
      const left = `${(offset / width) * 100}%`;
      spanRef.current.animate({ left }, { duration: 250, fill: "forwards" });
    };
    
    const handleMouseLeave = () => {
      spanRef.current.animate(
        { left: "50%" },
        { duration: 100, fill: "forwards" }
      );
    };
    
    const btn = btnRef.current;
    btn.addEventListener("mousemove", handleMouseMove);
    btn.addEventListener("mouseleave", handleMouseLeave);
    
    return () => {
      btn.removeEventListener("mousemove", handleMouseMove);
      btn.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);
  
  return (
    <motion.button
      whileTap={{ scale: 0.985 }}
      ref={btnRef}
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl bg-slate-950 px-8 py-4 text-lg font-semibold text-white border border-slate-700 ${className}`}
    >
      <span className="pointer-events-none relative z-10 mix-blend-difference">
        {children}
      </span>
      <span
        ref={spanRef}
        className="pointer-events-none absolute left-[50%] top-[50%] h-32 w-32 -translate-x-[50%] -translate-y-[50%] rounded-full bg-slate-100"
      />
    </motion.button>
  );
};

// Modern Hero Section
const ModernHero = ({ user }) => {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"]
  });
  
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, 100]);
  
  return (
    <section ref={targetRef} className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Animated Grid Background */}
      <div className="absolute inset-0">
        <motion.div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, #ffffff15 1px, transparent 1px),
              linear-gradient(to bottom, #ffffff15 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
          }}
          animate={{
            backgroundPosition: ['0px 0px', '80px 80px'],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      </div>
      
      {/* Glowing orbs */}
      <motion.div 
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div 
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.5, 0.3, 0.5],
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      
      <motion.div 
        className="relative z-10 text-center px-4 max-w-6xl"
        style={{ opacity, scale, y }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6"
        >
          <span className="inline-block px-4 py-2 bg-white/10 rounded-full text-sm font-medium backdrop-blur-sm border border-white/20">
            ✨ Next-Gen Form Builder
          </span>
        </motion.div>
        
        <motion.h1 
          className="text-7xl md:text-9xl font-black mb-6 tracking-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <span className="block">Build Forms</span>
          <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            In Minutes
          </span>
        </motion.h1>
        
        <motion.p 
          className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Drag, drop, and deploy. The most intuitive form builder with powerful analytics and seamless integrations.
        </motion.p>
        
        <motion.div 
          className="flex gap-6 justify-center flex-wrap"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {user ? (
            <Link href="/dashboard">
              <SpotlightButton>
                Open Dashboard →
              </SpotlightButton>
            </Link>
          ) : (
            <>
              <Link href="/sign-up">
                <SpotlightButton>
                  Get Started Free
                </SpotlightButton>
              </Link>
              <Link href="/sign-in">
                <SpotlightButton>
                  Sign In
                </SpotlightButton>
              </Link>
            </>
          )}
        </motion.div>
        
        <motion.div
          className="mt-16 text-sm text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          No credit card required • Free forever plan
        </motion.div>
      </motion.div>
      
      {/* Scroll indicator */}
      <motion.div 
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center p-2">
          <motion.div 
            className="w-1 h-2 bg-white rounded-full"
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
      </motion.div>
    </section>
  );
};

// Grid Features with Bento Box Layout
const GridFeatures = () => {
  const features = [
    {
      title: "Drag & Drop Builder",
      description: "Create forms visually with our intuitive interface",
      icon: "🎨",
      color: "from-blue-500 to-cyan-500",
      size: "large"
    },
    {
      title: "Real-time Analytics",
      description: "Track responses as they come in",
      icon: "📊",
      color: "from-purple-500 to-pink-500",
      size: "small"
    },
    {
      title: "Conditional Logic",
      description: "Smart forms that adapt to user input",
      icon: "🧠",
      color: "from-orange-500 to-red-500",
      size: "small"
    },
    {
      title: "Seamless Integrations",
      description: "Connect with 100+ apps and services",
      icon: "🔗",
      color: "from-green-500 to-emerald-500",
      size: "large"
    },
    {
      title: "Custom Branding",
      description: "Make it yours with full customization",
      icon: "✨",
      color: "from-pink-500 to-rose-500",
      size: "small"
    },
    {
      title: "Advanced Security",
      description: "Enterprise-grade data protection",
      icon: "🔒",
      color: "from-indigo-500 to-purple-500",
      size: "small"
    },
  ];
  
  return (
    <section className="py-32 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl md:text-7xl font-bold mb-6">
            Everything you need
          </h2>
          <p className="text-xl text-gray-400">
            Powerful features that scale with your needs
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`
                relative overflow-hidden rounded-3xl bg-gradient-to-br ${feature.color} p-[1px]
                ${feature.size === 'large' ? 'md:col-span-2' : ''}
              `}
            >
              <div className="bg-black rounded-3xl p-8 h-full backdrop-blur-xl">
                <div className="text-6xl mb-4">{feature.icon}</div>
                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
                
                {/* Hover glow effect */}
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 blur-2xl`}
                  whileHover={{ opacity: 0.2 }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Interactive Showcase
const InteractiveShowcase = () => {
  const [activeTab, setActiveTab] = useState(0);
  const tabs = [
    { name: "Builder", emoji: "🎨" },
    { name: "Analytics", emoji: "📊" },
    { name: "Responses", emoji: "📝" }
  ];
  
  return (
    <section className="py-32 px-4 bg-gradient-to-b from-black to-slate-900">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-7xl font-bold mb-6">
            See it in action
          </h2>
        </motion.div>
        
        {/* Tab Navigation */}
        <div className="flex justify-center gap-4 mb-12">
          {tabs.map((tab, i) => (
            <motion.button
              key={i}
              onClick={() => setActiveTab(i)}
              className={`px-8 py-4 rounded-xl font-semibold transition-all ${
                activeTab === i 
                  ? 'bg-white text-black' 
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="mr-2">{tab.emoji}</span>
              {tab.name}
            </motion.button>
          ))}
        </div>
        
        {/* Content Area */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 backdrop-blur-sm rounded-3xl p-12 border border-white/10"
        >
          <div className="aspect-video bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center">
            <div className="text-center">
              <div className="text-8xl mb-4">{tabs[activeTab].emoji}</div>
              <p className="text-2xl text-gray-300">{tabs[activeTab].name} Preview</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Testimonials Marquee
const TestimonialsMarquee = () => {
  const testimonials = [
    { name: "Sarah Chen", role: "Product Manager", text: "Game-changer for our team!", rating: 5 },
    { name: "Mike Johnson", role: "Developer", text: "Best form builder I've used", rating: 5 },
    { name: "Emily White", role: "Designer", text: "Beautiful and functional", rating: 5 },
    { name: "Alex Kumar", role: "Founder", text: "Saved us weeks of development", rating: 5 },
    { name: "Lisa Park", role: "Marketer", text: "Analytics are incredibly detailed", rating: 5 },
    { name: "Tom Davis", role: "CTO", text: "Rock-solid performance", rating: 5 },
  ];
  
  return (
    <section className="py-32 overflow-hidden bg-purple-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <h2 className="text-5xl md:text-7xl font-bold mb-6">
          Loved by thousands
        </h2>
        <p className="text-xl text-gray-400">Join teams shipping faster</p>
      </motion.div>
      
      <div className="relative">
        <motion.div
          className="flex gap-6"
          animate={{ x: [0, -1920] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        >
          {[...testimonials, ...testimonials, ...testimonials].map((testimonial, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-80 bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <span key={i} className="text-yellow-400">⭐</span>
                ))}
              </div>
              <p className="text-lg mb-4 text-gray-300">"{testimonial.text}"</p>
              <div>
                <p className="font-bold">{testimonial.name}</p>
                <p className="text-sm text-gray-400">{testimonial.role}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// Final CTA
const FinalCTA = ({ user }) => {
  return (
    <section className="py-32 px-4 relative overflow-hidden">
      {/* Animated gradient background */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-black-600"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
        }}
        transition={{ duration: 10, repeat: Infinity }}
      />
      
      <div className="relative z-10 max-w-5xl mx-auto text-center">
        <motion.h2 
          className="text-6xl md:text-8xl font-black mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Ready to build?
        </motion.h2>
        
        <motion.p 
          className="text-2xl mb-12 text-white/90"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          Start creating forms that convert in minutes
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="flex gap-6 justify-center flex-wrap"
        >
          {user ? (
            <Link href="/dashboard">
              <SpotlightButton className="bg-white text-black border-white">
                Go to Dashboard →
              </SpotlightButton>
            </Link>
          ) : (
            <>
              <Link href="/sign-up">
                <SpotlightButton className="bg-white text-black border-white">
                  Start Free Trial →
                </SpotlightButton>
              </Link>
              <Link href="/sign-in">
                <SpotlightButton>
                  Sign In
                </SpotlightButton>
              </Link>
            </>
          )}
        </motion.div>
        
        <motion.div
          className="mt-12 flex items-center justify-center gap-8 text-sm text-white/70"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
        >
          <span>✓ No credit card required</span>
          <span>✓ Free forever plan</span>
          <span>✓ Cancel anytime</span>
        </motion.div>
      </div>
    </section>
  );
};

export default FormBuilderLanding;
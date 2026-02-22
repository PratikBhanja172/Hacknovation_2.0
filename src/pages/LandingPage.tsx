import { motion } from 'framer-motion';
import { Activity, ArrowRight, Zap, Clock, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import heroBg from '@/assets/hero-bg.jpg';

const FEATURES = [
  { icon: <Brain className="w-8 h-8" />, title: 'AI Priority Scoring', desc: 'Intelligent triage based on symptoms, age & severity' },
  { icon: <Zap className="w-8 h-8" />, title: 'Dynamic Queue', desc: 'Real-time optimization with emergency insertions' },
  { icon: <Clock className="w-8 h-8" />, title: 'Wait Prediction', desc: 'Accurate estimated wait times for every patient' },
  { icon: <Activity className="w-8 h-8" />, title: 'Live Analytics', desc: 'Hospital flow visualization & utilization metrics' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={heroBg} alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 gradient-hero opacity-90" />
        </div>
        <div className="relative z-10 container mx-auto px-4 py-8">
          <nav className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-2">
              <Activity className="w-8 h-8 text-primary-foreground" />
              <span className="text-2xl font-display font-bold text-primary-foreground">MediCure</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="outline" className="border-primary-foreground/30 text-primary-foreground bg-primary-foreground/10 hover:bg-primary-foreground/20">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button className="gradient-primary text-primary-foreground">
                  Register
                </Button>
              </Link>
            </div>
          </nav>

          <div className="max-w-3xl py-16 md:py-24">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-6xl font-display font-bold text-primary-foreground leading-tight mb-6"
            >
              AI-Powered Hospital
              <br />
              <span className="text-secondary">Queue Optimization</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-xl"
            >
              Reduce wait times by up to 40% with intelligent scheduling, dynamic priority scoring, and real-time queue optimization.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Link to="/register">
                <Button
                  size="lg"
                  className="gradient-primary text-primary-foreground px-8 py-6 text-lg rounded-xl shadow-glow hover:opacity-90 transition-opacity"
                >
                  Get Started <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 container mx-auto px-4">
        <h2 className="text-3xl font-display font-bold text-center mb-12">Intelligent Healthcare Scheduling</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass-card p-6 hover-lift text-center"
            >
              <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-primary-foreground mx-auto mb-4">
                {f.icon}
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Wallet, TrendingDown, Bell, Sparkles, ArrowRight, Brain, Shield, Zap } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    { icon: TrendingDown, title: "Smart Spending Tracker", desc: "Monitor every rupee spent on Swiggy, Zomato & more with automatic categorization" },
    { icon: Bell, title: "Personality-Driven Nudges", desc: "Get roasted by a sarcastic AI or encouraged by a friendly buddy — you choose the vibe" },
    { icon: Brain, title: "AI-Powered Analysis", desc: "Deep insights into your spending patterns using advanced language models" },
    { icon: Sparkles, title: "Humorous Budget Coaching", desc: "Financial advice that's actually fun to read — with Bollywood references and memes" },
    { icon: Shield, title: "Privacy First", desc: "Your financial data stays secure with enterprise-grade encryption" },
    { icon: Zap, title: "Real-time Alerts", desc: "Instant notifications when you're approaching your budget limits" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <nav className="relative z-10 max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Wallet className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">BudgetNudge</span>
          </div>
          <Button onClick={() => navigate("/auth")} variant="outline">
            Sign In
          </Button>
        </nav>

        <div className="relative z-10 max-w-4xl mx-auto px-6 py-24 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Budget Intelligence
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
              Stop Overspending on
              <span className="text-primary"> Food Delivery</span>
              <br />
              <span className="text-accent-foreground">(With Humor)</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              BudgetNudge is your AI-powered financial buddy that tracks your Swiggy & Zomato spending 
              and sends you personality-driven funny nudges when you're about to blow your budget 💸
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button size="lg" onClick={() => navigate("/auth")} className="gap-2 text-base px-8">
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Why BudgetNudge?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Because your wallet deserves better than "just one more biryani"
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-card border border-border hover:shadow-lg transition-shadow"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <f.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="bg-primary rounded-3xl p-12 text-primary-foreground">
          <h2 className="text-3xl font-bold mb-4">Ready to Save Money?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-md mx-auto">
            Join BudgetNudge and let AI help you build better spending habits — one funny nudge at a time.
          </p>
          <Button size="lg" variant="secondary" onClick={() => navigate("/auth")} className="gap-2 text-base">
            Start Tracking Now <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <p>Built with ❤️ for ACM KLH Hackathon • BudgetNudge © 2026</p>
      </footer>
    </div>
  );
};

export default Landing;

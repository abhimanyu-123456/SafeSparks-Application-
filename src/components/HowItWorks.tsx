import { motion } from "framer-motion";
import { UserPlus, Shield, MapPin, Bell } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    title: "Sign Up Securely",
    description: "Create your account with phone number verification and OTP authentication in seconds.",
    step: "01",
  },
  {
    icon: Shield,
    title: "Add Your Circle",
    description: "Import emergency contacts and create your family safety network with just a few taps.",
    step: "02",
  },
  {
    icon: MapPin,
    title: "Enable Auto-Tracking",
    description: "Turn on automated location sharing with smart battery management for continuous protection.",
    step: "03",
  },
  {
    icon: Bell,
    title: "Stay Connected",
    description: "Receive real-time alerts, view live locations, and access emergency features instantly.",
    step: "04",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-24 bg-gradient-to-b from-secondary/20 to-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold mb-4">How It Works</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Get started with Safespaks in minutes and experience peace of mind around the clock.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connection line */}
          <div className="hidden lg:block absolute top-20 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/20 via-accent/40 to-primary/20 z-0" />

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative z-10"
              >
                <div className="bg-card rounded-2xl p-6 border border-border shadow-soft hover:shadow-hover transition-all duration-300 h-full">
                  <div className="relative mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto">
                      <Icon className="w-8 h-8 text-primary-foreground" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                      <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                        {step.step}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold mb-3 text-center">{step.title}</h3>
                  <p className="text-muted-foreground text-center leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;

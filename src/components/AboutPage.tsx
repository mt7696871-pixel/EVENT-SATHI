import { motion } from 'motion/react';
import { ArrowLeft, MapPin, Target, Sparkles } from 'lucide-react';

interface AboutPageProps {
  onBack: () => void;
}

export default function AboutPage({ onBack }: AboutPageProps) {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Hero Section with Background Image */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&q=80&w=1920" 
            alt="People party in lawn" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-teal-950/40 backdrop-blur-[2px]" />
        </div>

        <div className="relative z-10 text-center px-6">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={onBack}
            className="absolute top-[-10vh] left-0 flex items-center gap-2 text-white/80 hover:text-white transition-colors font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </motion.button>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-5xl md:text-8xl font-bold text-white tracking-tighter uppercase"
          >
            We Plan You Party
          </motion.h1>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16">
          {/* Who We Are */}
          <div className="md:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 text-teal-700 text-sm font-bold tracking-wider uppercase">
                <Sparkles className="w-4 h-4" />
                Who We Are
              </div>
              
              <h2 className="text-4xl md:text-5xl font-bold text-teal-950 leading-tight">
                Creating experiences that stay with you.
              </h2>
              
              <div className="space-y-6 text-lg text-teal-800/70 font-light leading-relaxed">
                <p>
                  At <span className="font-bold text-teal-900">EVENT SATHI</span>, we don’t just plan events; we create experiences that keep you in memory long after the lights go down. Based in the heart of Kanpur, we are a premier event management and hosting company dedicated to transforming ordinary gatherings into extraordinary milestones.
                </p>
                <p>
                  Whether it’s a high-stakes corporate summit, a lavish lifestyle wedding, or an intimate cultural celebration, we bring a blend of modern innovation and traditional hospitality to every project we touch.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Sidebar Info */}
          <div className="md:col-span-4 space-y-12">
            {/* What Sets Us Apart */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h3 className="text-xl font-bold text-teal-950 uppercase tracking-widest border-b border-teal-100 pb-4">
                What Sets Us Apart?
              </h3>
              
              <div className="space-y-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-teal-700 font-bold">
                    <MapPin className="w-5 h-5" />
                    Local Expertise
                  </div>
                  <p className="text-sm text-teal-800/60 leading-relaxed">
                    We understand the local vendors, venues, and logistics better than anyone and execute in best ways.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-teal-700 font-bold">
                    <Target className="w-5 h-5" />
                    End-to-End Execution
                  </div>
                  <p className="text-sm text-teal-800/60 leading-relaxed">
                    From the first conceptual mood board to the final guest farewell, we handle the heavy lifting so you can be a guest at your own event.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Our Mission */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="p-8 rounded-[2rem] bg-teal-950 text-white space-y-4"
            >
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-teal-400">Our Mission</h3>
              <p className="text-lg font-light leading-relaxed">
                To become the most trusted event partner in Uttar Pradesh by bridging the gap between imaginative concepts and logistical reality. We make every Event seamless, stress-free, and spectacular success.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-teal-50 py-20 px-6 text-center">
        <div className="max-w-2xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-teal-950">Ready to start your journey with us?</h2>
          <button 
            onClick={onBack}
            className="px-10 py-4 rounded-full bg-teal-900 text-white font-bold hover:bg-teal-800 transition-all shadow-xl shadow-teal-900/10"
          >
            View Our Services
          </button>
        </div>
      </section>
    </div>
  );
}

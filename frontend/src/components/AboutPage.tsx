import { Heart, Users, Clock, Shield } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';

interface AboutPageProps {
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'get-started' | 'app') => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header showNav onNavigate={onNavigate} currentPage="about" />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-[#f4e8d8] to-white py-16 md:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#5b8fa3] rounded-full mb-6">
              <Heart className="w-8 h-8 text-white fill-white" />
            </div>
            <h1 className="text-4xl md:text-5xl text-foreground mb-6">
              Preserving Love Across Generations
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              In a world that moves too fast, some moments deserve to be held forever. 
              Timeless Love helps families create lasting connections through the power of shared memories.
            </p>
          </div>
        </section>

        {/* The Why */}
        <section className="py-16 md:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl text-foreground mb-8 text-center">Why Timeless Love?</h2>
            
            <div className="prose prose-lg max-w-none">
              <p className="text-muted-foreground leading-relaxed mb-6">
                Research in developmental psychology consistently shows that children who understand their family history 
                develop stronger self-esteem, better emotional resilience, and a clearer sense of identity. When children 
                know the stories of their parents and grandparents—the struggles, triumphs, everyday moments, and expressions 
                of love—they internalize a narrative of belonging that becomes their foundation.
              </p>

              <p className="text-muted-foreground leading-relaxed mb-6">
                Dr. Marshall Duke and Dr. Robyn Fivush of Emory University discovered that children who knew more about 
                their family's history showed higher levels of emotional well-being. They called this the "Do You Know?" 
                scale, measuring whether children knew stories about their relatives, understood their heritage, and felt 
                connected to something larger than themselves.
              </p>

              <p className="text-muted-foreground leading-relaxed">
                But in our digital age, these stories risk being lost in scattered devices, forgotten cloud accounts, or 
                simply never captured at all. Parents often think, "I'll remember this moment," only to find details fade 
                with time. Timeless Love solves this by creating a dedicated, secure space where every precious memory is 
                intentionally preserved and thoughtfully shared at just the right moment in a child's life.
              </p>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="py-16 md:py-20 bg-[#faf9f7]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl text-foreground mb-12 text-center">Our Core Values</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl p-8 border border-border">
                <div className="w-12 h-12 bg-[#5b8fa3] rounded-full flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl text-foreground mb-3">Privacy First</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Your family's memories belong to you alone. We use end-to-end encryption, strict data separation, 
                  and zero-knowledge architecture to ensure your precious moments remain private and secure.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 border border-border">
                <div className="w-12 h-12 bg-[#ff9f7f] rounded-full flex items-center justify-center mb-4">
                  <Heart className="w-6 h-6 text-white fill-white" />
                </div>
                <h3 className="text-xl text-foreground mb-3">Emotional Intelligence</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We understand that memories carry emotional weight. Our platform helps you organize and share 
                  memories in age-appropriate ways that nurture healthy emotional development.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 border border-border">
                <div className="w-12 h-12 bg-[#5b8fa3] rounded-full flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl text-foreground mb-3">Thoughtful Timing</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Schedule memories to be revealed at milestone birthdays, graduations, or specific ages. 
                  Create time capsules that surprise and delight your children when they're ready.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 border border-border">
                <div className="w-12 h-12 bg-[#ff9f7f] rounded-full flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl text-foreground mb-3">Multigenerational Connection</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Build bridges between generations. Share not just photos, but the stories, values, and wisdom 
                  that define your family's unique legacy.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* The Science */}
        <section className="py-16 md:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl text-foreground mb-8 text-center">The Science of Shared Stories</h2>
            
            <div className="space-y-6">
              <div className="bg-secondary/30 rounded-xl p-6 border-l-4 border-[#5b8fa3]">
                <p className="text-muted-foreground leading-relaxed italic">
                  "Children who know about their family's history have a stronger sense of control over their lives, 
                  higher self-esteem, and believe their families function more successfully."
                </p>
                <p className="text-sm text-muted-foreground mt-3">
                  — Dr. Marshall Duke, Emory University
                </p>
              </div>

              <p className="text-muted-foreground leading-relaxed">
                The "intergenerational self" concept suggests that when children understand their place in a larger 
                family narrative, they develop resilience. They learn that challenges are part of every life story, 
                that their family has overcome difficulties before, and that they inherit not just traits but also 
                strength, creativity, and love.
              </p>

              <p className="text-muted-foreground leading-relaxed">
                Timeless Love doesn't just store memories—it helps you build your family's narrative in a way that 
                strengthens bonds, celebrates heritage, and gives children the gift of belonging to something greater 
                than themselves.
              </p>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-16 md:py-20 bg-gradient-to-b from-white to-[#f4e8d8]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl text-foreground mb-6">
              Start Building Your Family's Legacy Today
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Every memory you preserve today becomes a treasure tomorrow.
            </p>
            <button
              onClick={() => onNavigate('app')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#5b8fa3] text-white rounded-full hover:bg-[#4a7a8c] transition-colors"
            >
              <Heart className="w-5 h-5 fill-white" />
              Get Started Free
            </button>
          </div>
        </section>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
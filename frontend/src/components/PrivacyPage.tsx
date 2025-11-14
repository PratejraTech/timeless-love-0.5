import { Shield, Lock, Eye, Database, Key, FileCheck } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';

interface PrivacyPageProps {
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'get-started' | 'app') => void;
}

export function PrivacyPage({ onNavigate }: PrivacyPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header showNav onNavigate={onNavigate} currentPage="privacy" />
      
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-b from-[#f4e8d8] to-white py-16 md:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#5b8fa3] rounded-full mb-6">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl text-foreground mb-6">
              Your Family Data is Sacred
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              At Timeless Love, we understand that family memories are among the most precious and private 
              things you possess. Our commitment to your privacy is unwavering.
            </p>
          </div>
        </section>

        {/* Core Principles */}
        <section className="py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl text-foreground mb-12 text-center">Our Privacy Principles</h2>
            
            <div className="grid md:grid-cols-3 gap-8 mb-16">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#5b8fa3]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-8 h-8 text-[#5b8fa3]" />
                </div>
                <h3 className="text-xl text-foreground mb-3">End-to-End Encryption</h3>
                <p className="text-muted-foreground">
                  Every photo, video, and message is encrypted before leaving your device. 
                  Only you hold the keys.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-[#ff9f7f]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Eye className="w-8 h-8 text-[#ff9f7f]" />
                </div>
                <h3 className="text-xl text-foreground mb-3">Zero Knowledge</h3>
                <p className="text-muted-foreground">
                  We can't see your memories. Our servers store encrypted data that only your 
                  family can decrypt.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-[#5b8fa3]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Database className="w-8 h-8 text-[#5b8fa3]" />
                </div>
                <h3 className="text-xl text-foreground mb-3">Data Sovereignty</h3>
                <p className="text-muted-foreground">
                  Your data is yours. Export anytime, delete permanently, full control 
                  always in your hands.
                </p>
              </div>
            </div>

            {/* Detailed Privacy Policy */}
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-2xl p-8 border border-border">
                <h3 className="text-2xl text-foreground mb-6">Detailed Privacy Policy</h3>
                
                <div className="space-y-8">
                  <div>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-8 h-8 bg-[#5b8fa3] rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                        <FileCheck className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="text-lg text-foreground mb-2">What We Collect</h4>
                        <p className="text-muted-foreground leading-relaxed mb-2">
                          We collect only what's necessary to provide our service:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                          <li>Account information (email, display name)</li>
                          <li>Encrypted media files and associated metadata</li>
                          <li>Delivery schedules and recipient preferences</li>
                          <li>Usage analytics (anonymized and aggregated)</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-8 h-8 bg-[#ff9f7f] rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                        <Lock className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="text-lg text-foreground mb-2">How We Protect Your Data</h4>
                        <p className="text-muted-foreground leading-relaxed mb-3">
                          Your family memories deserve military-grade protection:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                          <li><strong>AES-256 encryption</strong> for all stored media files</li>
                          <li><strong>TLS 1.3</strong> for all data in transit</li>
                          <li><strong>Strict data separation</strong> between personally identifiable information and media metadata</li>
                          <li><strong>Regular security audits</strong> by independent third parties</li>
                          <li><strong>AI moderation</strong> operates only on hashed temporary data, never raw content</li>
                          <li><strong>Automatic redaction</strong> of any accidentally captured sensitive information</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-8 h-8 bg-[#5b8fa3] rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                        <Key className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="text-lg text-foreground mb-2">Who Has Access</h4>
                        <p className="text-muted-foreground leading-relaxed mb-2">
                          <strong>You and only you.</strong> We employ a zero-knowledge architecture where:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                          <li>Encryption happens on your device before upload</li>
                          <li>Decryption keys are derived from your credentials, never stored on our servers</li>
                          <li>Our staff cannot view your memories, even if they wanted to</li>
                          <li>Law enforcement requests are met with encrypted data we cannot decrypt</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-8 h-8 bg-[#ff9f7f] rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                        <Shield className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="text-lg text-foreground mb-2">Your Rights</h4>
                        <p className="text-muted-foreground leading-relaxed mb-2">
                          You have complete control over your family's data:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                          <li><strong>Right to access:</strong> View all data we store about you</li>
                          <li><strong>Right to export:</strong> Download your entire archive anytime</li>
                          <li><strong>Right to delete:</strong> Permanently remove your account and all associated data</li>
                          <li><strong>Right to portability:</strong> Take your memories to another service</li>
                          <li><strong>Right to be forgotten:</strong> Complete data erasure within 30 days of request</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-8 h-8 bg-[#5b8fa3] rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                        <Database className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="text-lg text-foreground mb-2">What We Don't Do</h4>
                        <p className="text-muted-foreground leading-relaxed mb-2">
                          Our commitment to your family's privacy means:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                          <li>We never sell your data to third parties</li>
                          <li>We never use your memories for advertising</li>
                          <li>We never train AI models on your private content</li>
                          <li>We never share data with social media platforms</li>
                          <li>We never track you across other websites</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="py-16 bg-[#faf9f7]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl text-foreground mb-4">Questions About Privacy?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              We're here to address any concerns. Transparency is part of our commitment to you.
            </p>
            <button className="inline-flex items-center gap-2 px-6 py-3 bg-[#5b8fa3] text-white rounded-full hover:bg-[#4a7a8c] transition-colors">
              Contact Privacy Team
            </button>
          </div>
        </section>

        {/* Last Updated */}
        <section className="py-8 border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-sm text-muted-foreground text-center">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </section>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
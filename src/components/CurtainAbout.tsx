import React from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

export const CurtainAbout: React.FC = () => {
  return (
    <section 
      id="about" 
      className="relative z-10 bg-[#0D0D0D] rounded-t-[2.5rem] border-t border-white/10 shadow-[0_-20px_50px_rgba(0,0,0,0.8)] pt-24 pb-24 px-6 sm:px-10"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Section Metadata Header */}
        <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 pb-8 hairline-border-b mb-16">
          <span>01 / About</span>
          <span>How I Work</span>
        </div>

        {/* Narrative Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-24">
          
          <div className="lg:col-span-4">
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-white font-light leading-tight">
              Writing That Ranks and Still Sounds Human.
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-6 text-zinc-300 font-light text-base sm:text-lg leading-relaxed">
            <p>
              Search has changed. People now get answers from Google, ChatGPT and Perplexity, not just from a list of links. What still earns the click is the same as ever: content that answers the question clearly and comes from someone who has actually done the thing.
            </p>
            <p>
              I studied hotel management at <span className="text-white font-normal">STIEPAR YAPARI AKTRIPA</span>, and it shaped how I write. In a good hotel, you think about what a guest needs before they ask. In a good article, you answer the reader's next question before they have to go looking for it.
            </p>
            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono uppercase tracking-widest text-zinc-400">
              <span>● Async-First Workflow</span>
              <span>● WordPress &amp; Elementor</span>
              <span>● Fact-Checked Drafts</span>
            </div>
          </div>

        </div>

        {/* Editorial Metrics Strip (Clean Hairline Grid) */}
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-6">
            At a Glance
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/10 divide-y divide-x divide-white/10 bg-[#121212]/50">
            {PORTFOLIO_DATA.metrics.map((metric, idx) => (
              <div 
                key={idx} 
                className="p-8 sm:p-10 flex flex-col justify-between hover:bg-white/[0.02] transition-colors"
              >
                <div className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-white font-light tracking-tight mb-4">
                  {metric.value}
                </div>
                <div>
                  <div className="text-xs font-mono uppercase tracking-widest text-white font-medium mb-1">
                    {metric.label}
                  </div>
                  <div className="text-xs text-zinc-400 font-light leading-relaxed">
                    {metric.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

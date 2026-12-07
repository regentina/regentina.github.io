import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  onContactClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onContactClick }) => {
  const [time, setTime] = useState<string>('');
  const [scrolled, setScrolled] = useState<boolean>(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const isArticles = location.pathname.startsWith('/articles');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now);
      setTime(formatted);
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSectionLink = (sectionId: string) => {
    if (isHome) {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate(`/#${sectionId}`);
  };

  const handleContact = () => {
    if (onContactClick && isHome) {
      onContactClick();
      return;
    }
    handleSectionLink('contact');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none transition-all duration-300">
      <div
        className={`w-full transition-all duration-300 ${
          scrolled || !isHome
            ? 'bg-[#060606]/85 backdrop-blur-md hairline-border-b'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between pointer-events-auto">
          {/* Logo on Left: Bespoke Monogram ЯR */}
          <Link
            to="/"
            onClick={() => {
              if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Rory Regentina — Home"
            className="group flex items-center transition-all duration-300 hover:opacity-80 active:scale-95 cursor-pointer py-1"
          >
            <svg
              viewBox="0 0 1057 628"
              className="h-6 sm:h-7 w-auto text-white transition-transform duration-300 group-hover:scale-105"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d="M147.0 628Q163.0 628 199.5 589.5Q236.0 551 287.0 479.5Q338.0 408 402.0 309L335.0 288Q251.0 409 192.5 481.0Q134.0 553 89.0 584.5Q44.0 616 3.0 616Q0.0 616 0.0 622.0Q0.0 628 3.0 628Q59.0 628 94.5 628.0Q130.0 628 147.0 628ZM387.0 0Q303.0 0 258.5 35.5Q214.0 71 214.0 130Q214.0 186 246.0 230.0Q278.0 274 329.5 299.0Q381.0 324 440.0 324Q452.0 324 465.0 323.5Q478.0 323 489.0 322V547Q489.0 576 483.5 591.0Q478.0 606 460.5 611.0Q443.0 616 408.0 616Q405.0 616 405.0 622.0Q405.0 628 408.0 628Q433.0 628 463.0 627.0Q493.0 626 529.0 626Q563.0 626 594.0 627.0Q625.0 628 650.0 628Q653.0 628 653.0 622.0Q653.0 616 650.0 616Q616.0 616 598.5 611.0Q581.0 606 574.5 591.0Q568.0 576 568.0 547V84Q568.0 55 574.0 40.5Q580.0 26 597.0 20.5Q614.0 15 649.0 15Q651.0 15 651.0 9.0Q651.0 3 649.0 3Q624.0 3 593.5 4.5Q563.0 6 529.0 6Q497.0 6 457.0 3.0Q417.0 0 387.0 0ZM296.0 162Q296.0 106 311.0 74.5Q326.0 43 353.5 30.0Q381.0 17 418.0 17Q456.0 17 472.5 30.5Q489.0 44 489.0 86V297Q475.0 298 458.5 299.0Q442.0 300 430.0 300Q356.0 300 326.0 266.0Q296.0 232 296.0 162Z M910.0 628Q894.0 628 857.5 589.5Q821.0 551 770.0 479.5Q719.0 408 655.0 309L722.0 288Q806.0 409 864.5 481.0Q923.0 553 968.0 584.5Q1013.0 616 1054.0 616Q1057.0 616 1057.0 622.0Q1057.0 628 1054.0 628Q998.0 628 962.5 628.0Q927.0 628 910.0 628ZM670.0 0Q754.0 0 798.5 35.5Q843.0 71 843.0 130Q843.0 186 811.0 230.0Q779.0 274 727.5 299.0Q676.0 324 617.0 324Q605.0 324 592.0 323.5Q579.0 323 568.0 322V547Q568.0 576 573.5 591.0Q579.0 606 596.5 611.0Q614.0 616 649.0 616Q652.0 616 652.0 622.0Q652.0 628 649.0 628Q624.0 628 594.0 627.0Q564.0 626 528.0 626Q494.0 626 463.0 627.0Q432.0 628 407.0 628Q404.0 628 404.0 622.0Q404.0 616 407.0 616Q441.0 616 458.5 611.0Q476.0 606 482.5 591.0Q489.0 576 489.0 547V84Q489.0 55 483.0 40.5Q477.0 26 460.0 20.5Q443.0 15 408.0 15Q406.0 15 406.0 9.0Q406.0 3 408.0 3Q433.0 3 463.5 4.5Q494.0 6 528.0 6Q560.0 6 600.0 3.0Q640.0 0 670.0 0ZM761.0 162Q761.0 106 746.0 74.5Q731.0 43 703.5 30.0Q676.0 17 639.0 17Q601.0 17 584.5 30.5Q568.0 44 568.0 86V297Q582.0 298 598.5 299.0Q615.0 300 627.0 300Q701.0 300 731.0 266.0Q761.0 232 761.0 162Z"
                fillRule="evenodd"
              />
            </svg>
          </Link>

          {/* Center / Status */}
          <div className="hidden xl:flex items-center gap-4 text-xs font-mono uppercase tracking-widest text-zinc-400 whitespace-nowrap shrink-0">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-pulse" />
              <span>Indonesia {time && `[${time} UTC+7]`}</span>
            </span>
            <span className="text-zinc-600">/</span>
            <span>Async Worldwide</span>
          </div>

          {/* Right Navigation Links & Minimal CTA */}
          <div className="flex items-center gap-4 sm:gap-6 text-xs font-mono tracking-widest uppercase whitespace-nowrap shrink-0">
            <nav className="hidden lg:flex items-center gap-6 text-zinc-400">
              <button
                onClick={() => handleSectionLink('about')}
                className="hover:text-white transition-colors cursor-pointer uppercase tracking-widest whitespace-nowrap"
              >
                01 About
              </button>
              <button
                onClick={() => handleSectionLink('capabilities')}
                className="hover:text-white transition-colors cursor-pointer uppercase tracking-widest whitespace-nowrap"
              >
                02 Capabilities
              </button>
              <button
                onClick={() => handleSectionLink('routes')}
                className="hover:text-white transition-colors cursor-pointer uppercase tracking-widest whitespace-nowrap"
              >
                03 Fieldwork
              </button>
              <Link
                to="/articles"
                className={`transition-colors whitespace-nowrap ${
                  isArticles ? 'text-[#E5D5C5]' : 'hover:text-white'
                }`}
              >
                04 Articles
              </Link>
            </nav>

            {/* Mobile/Tablet Articles Quick Link */}
            <Link
              to="/articles"
              className={`lg:hidden transition-colors whitespace-nowrap ${
                isArticles ? 'text-[#E5D5C5]' : 'text-zinc-300 hover:text-white'
              }`}
            >
              Articles
            </Link>

            <button
              onClick={handleContact}
              className="px-4 py-2 border border-white/20 text-white rounded-full hover:bg-white hover:text-black transition-all duration-300 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Get in Touch</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

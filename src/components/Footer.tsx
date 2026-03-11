import { useState } from 'react';
import { Instagram, Facebook, Twitter, Phone, Mail, MapPin, X } from 'lucide-react';

const Footer = () => {
  const [showAbout, setShowAbout] = useState(false);

  return (
    <footer className="mt-auto">
      <div className="rounded-2xl mx-4 mb-4 md:mx-8 md:mb-8 p-6 md:p-8" style={{ background: 'linear-gradient(180deg, #7A2E00 0%, #3B0A0A 100%)' }}>
        {/* About Us Panel */}
        {showAbout && (
          <div className="mb-5 rounded-xl bg-white/10 backdrop-blur-sm p-4 relative">
            <button onClick={() => setShowAbout(false)} className="absolute top-3 right-3 text-white/60 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-white font-display font-semibold text-lg mb-2">About Us</h3>
            <p className="text-white/80 text-sm leading-relaxed">
              We are a modern hair and beauty salon located in Nairobi, dedicated to providing top-quality services in a friendly and professional environment. Our team of skilled stylists ensures every client leaves looking and feeling their best.
            </p>
          </div>
        )}

        {/* Nav Links */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm font-medium text-white/80">
          <div className="flex flex-wrap gap-4 md:gap-6">
            <span className="hover:text-white transition-colors cursor-pointer">Services</span>
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => setShowAbout(!showAbout)}>About Us</span>
            <span className="hover:text-white transition-colors cursor-pointer">Contact</span>
          </div>
          <div className="flex flex-wrap gap-4 md:gap-6">
            <span className="hover:text-white transition-colors cursor-pointer">Hours</span>
            <span className="hover:text-white transition-colors cursor-pointer">Location</span>
            <span className="hover:text-white transition-colors cursor-pointer">Policy</span>
          </div>
        </div>

        <div className="border-t border-white/15 my-5" />

        {/* Social Icons */}
        <div className="flex items-center justify-center gap-6">
          <a href="#" className="text-white/70 hover:text-white transition-colors"><Instagram className="w-6 h-6" /></a>
          <a href="#" className="text-white/70 hover:text-white transition-colors"><Facebook className="w-6 h-6" /></a>
          <a href="#" className="text-white/70 hover:text-white transition-colors"><Twitter className="w-6 h-6" /></a>
          <a href="#" className="text-white/70 hover:text-white transition-colors"><Phone className="w-6 h-6" /></a>
          <a href="#" className="text-white/70 hover:text-white transition-colors"><Mail className="w-6 h-6" /></a>
          <a href="#" className="text-white/70 hover:text-white transition-colors"><MapPin className="w-6 h-6" /></a>
        </div>

        {/* Copyright */}
        <p className="text-center text-white/50 text-sm mt-5">
          © {new Date().getFullYear()} Smart Salon. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;

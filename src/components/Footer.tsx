import { Instagram, Facebook, Twitter, Phone, Mail, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="mt-auto">
      <div className="rounded-2xl mx-4 mb-4 md:mx-8 md:mb-8 p-6 md:p-8" style={{ background: 'linear-gradient(180deg, #7A2E00 0%, #3B0A0A 100%)' }}>
        {/* Nav Links */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm font-medium text-white/80">
          <div className="flex flex-wrap gap-4 md:gap-6">
            <span className="hover:text-white transition-colors cursor-pointer">Services</span>
            <span className="hover:text-white transition-colors cursor-pointer">About Us</span>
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

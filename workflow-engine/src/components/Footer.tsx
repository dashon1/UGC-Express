import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-gray-400">
          <div className="mb-2 sm:mb-0">
            <span className="font-semibold text-white">UGC Express</span> - Express Your Creativity, Automate Your Success
          </div>
          <div className="text-gray-500">
            Powered by <span className="text-gray-400 font-medium">AI Microtechlink Inc.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
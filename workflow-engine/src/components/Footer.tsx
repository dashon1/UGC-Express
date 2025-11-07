import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-center items-center text-sm text-gray-400">
          <div className="text-gray-300">
            <span className="font-medium text-white">UGC Express</span> powered by <span className="font-medium">AI Microtechlink Inc.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
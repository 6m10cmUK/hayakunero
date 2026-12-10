import { motion } from 'framer-motion';
import { useState } from 'react';

interface NavigationProps {
  onPageSelect: (page: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ onPageSelect }) => {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'gallery', label: 'Gallery' },
    { id: 'sousaku', label: '創作企画関連' },
    { id: 'offline_event', label: 'OFFLINE-EVENT' },
    { id: 'dairiRPG', label: 'しぐれの代理RPG' },
    { id: 'game', label: 'GAME' },
    { id: 'baseball2023', label: 'はやく寝ろ甲子園2023' },
  ];

  return (
    <>
      {/* デスクトップ版 */}
      <motion.div
        className="hidden md:block absolute right-0 top-1/2 transform -translate-y-1/2 p-5 bg-white/90 backdrop-blur-sm rounded-l-lg shadow-lg"
        initial={{ opacity: 0, right: -100 }}
        animate={{ opacity: 1, right: 20 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <div className="space-y-3">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className="block w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors"
              onClick={() => onPageSelect(item.id)}
            >
              {item.label}
            </button>
          ))}
          
          <div className="pt-4 mt-4 border-t border-gray-200 text-xs text-gray-600">
            <p>illustration: 白湯丸太</p>
            <p>Design & Coding: 木林ユピテル</p>
          </div>
        </div>
      </motion.div>

      {/* モバイル版 */}
      <div className="md:hidden">
        <button
          className="fixed bottom-5 right-5 z-30 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="space-y-1">
            <div className="w-6 h-0.5 bg-gray-700"></div>
            <div className="w-6 h-0.5 bg-gray-700"></div>
            <div className="w-6 h-0.5 bg-gray-700"></div>
          </div>
        </button>

        {isOpen && (
          <motion.div
            className="fixed bottom-20 right-5 z-20 bg-white/95 backdrop-blur-sm p-4 rounded-lg shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <div className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  className="block w-full text-left px-3 py-2 rounded hover:bg-gray-100 transition-colors text-sm"
                  onClick={() => {
                    onPageSelect(item.id);
                    setIsOpen(false);
                  }}
                >
                  {item.label}
                </button>
              ))}
              
              <div className="pt-3 mt-3 border-t border-gray-200 text-xs text-gray-600">
                <p>illustration: 白湯丸太</p>
                <p>Design & Coding: 木林ユピテル</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};
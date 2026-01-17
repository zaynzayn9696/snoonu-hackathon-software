import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { restaurantFilters } from '../data/staticData';

export default function CategoryFilters() {
  const [activeFilter, setActiveFilter] = useState(1);
  const [scrollPosition, setScrollPosition] = useState(0);

  const scroll = (direction) => {
    const container = document.getElementById('filter-scroll');
    const scrollAmount = 200;
    if (container) {
      const newPosition = direction === 'left' 
        ? Math.max(0, scrollPosition - scrollAmount)
        : scrollPosition + scrollAmount;
      container.scrollTo({ left: newPosition, behavior: 'smooth' });
      setScrollPosition(newPosition);
    }
  };

  return (
    <div className="relative">
      {/* Scroll Left Button */}
      <button 
        onClick={() => scroll('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full p-2 hover:bg-gray-50 transition-colors"
      >
        <ChevronLeft size={20} />
      </button>

      {/* Filters Container */}
      <div 
        id="filter-scroll"
        className="flex items-center gap-4 overflow-x-auto scrollbar-hide px-10 py-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {restaurantFilters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={`flex flex-col items-center gap-2 min-w-[70px] transition-all ${
              activeFilter === filter.id ? 'scale-105' : ''
            }`}
          >
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl transition-all ${
              activeFilter === filter.id 
                ? 'bg-[#E31837] shadow-lg' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}>
              {filter.icon}
            </div>
            <span className={`text-xs font-medium whitespace-nowrap ${
              activeFilter === filter.id ? 'text-[#E31837]' : 'text-gray-600'
            }`}>
              {filter.name}
            </span>
          </button>
        ))}
      </div>

      {/* Scroll Right Button */}
      <button 
        onClick={() => scroll('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full p-2 hover:bg-gray-50 transition-colors"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}

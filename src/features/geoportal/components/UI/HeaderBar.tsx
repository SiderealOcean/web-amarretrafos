'use client';

import React from 'react';
import Image from 'next/image';

export function HeaderBar() {
  return (
    <header className="flex items-center p-2 bg-[#5FD0DF] text-white shadow-md z-10">
      <div className="flex items-center">
        <div className="mr-2">
          <Image 
            src="/globe.svg" 
            alt="Logo" 
            width={40} 
            height={40} 
            className="rounded-sm"
          />
        </div>
        <h1 className="text-xl font-bold">Geoportal Amarretrafos</h1>
      </div>
    </header>
  );
}

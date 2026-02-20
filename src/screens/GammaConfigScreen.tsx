import React from 'react';

const GammaConfigScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
      <button onClick={onBack} className="text-accent-cyan mb-4 text-sm">← Volver</button>
      <h1 className="text-white text-xl md:text-2xl font-black uppercase italic">Configuración Gamma</h1>
    </div>
  );
};

export default GammaConfigScreen;

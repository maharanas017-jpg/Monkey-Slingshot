/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LanguageCode, TRANSLATIONS } from '../types';
import { ShoppingBag, Zap, Flame, Snowflake, Compass, Coins } from 'lucide-react';

interface StoreProps {
  language: LanguageCode;
  coconuts: number;
  earthquakeCount: number;
  iceCount: number;
  locatorCount: number;
  onBuyItem: (itemType: 'earthquake' | 'ice' | 'locator', cost: number) => void;
  onClose: () => void;
}

export const Store: React.FC<StoreProps> = ({
  language,
  coconuts,
  earthquakeCount,
  iceCount,
  locatorCount,
  onBuyItem,
  onClose
}) => {
  const t = TRANSLATIONS[language];

  const ITEMS = [
    {
      id: 'earthquake' as const,
      name: t.itemEarthquake,
      desc: t.itemEarthquakeDesc,
      icon: <Flame className="w-8 h-8 text-orange-500 animate-pulse" />,
      cost: 3,
      owned: earthquakeCount
    },
    {
      id: 'ice' as const,
      name: t.itemIce,
      desc: t.itemIceDesc,
      icon: <Snowflake className="w-8 h-8 text-cyan-400" />,
      cost: 4,
      owned: iceCount
    },
    {
      id: 'locator' as const,
      name: t.itemTarget,
      desc: t.itemTargetDesc,
      icon: <Compass className="w-8 h-8 text-yellow-400 animate-spin-slow" />,
      cost: 2,
      owned: locatorCount
    }
  ];

  return (
    <div className="w-full max-w-xl mx-auto bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white">
      {/* Shop Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl font-bold font-sans tracking-tight">{t.shop}</h2>
        </div>
        
        {/* Coconut Wallet display */}
        <div className="bg-emerald-950/40 border border-emerald-500/30 px-3.5 py-1.5 rounded-full flex items-center gap-2">
          <span className="text-sm font-bold font-mono text-yellow-300">{coconuts}</span>
          <span className="text-sm">🥥</span>
        </div>
      </div>

      {/* Items list */}
      <div className="space-y-4 mb-6">
        {ITEMS.map((item) => {
          const canAfford = coconuts >= item.cost;
          return (
            <div 
              key={item.id} 
              className="bg-black/40 border border-white/5 hover:border-emerald-500/10 rounded-2xl p-4 flex items-center justify-between gap-4 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  {item.icon}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-white">{item.name}</span>
                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded-full">
                      Owned: {item.owned}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-sans max-w-xs">{item.desc}</p>
                </div>
              </div>

              {/* Purchase button */}
              <button
                id={`btn_buy_${item.id}`}
                disabled={!canAfford}
                onClick={() => onBuyItem(item.id, item.cost)}
                className={`py-2.5 px-4 rounded-xl flex items-center gap-1.5 font-bold transition-all text-xs cursor-pointer ${
                  canAfford
                    ? 'bg-yellow-400 hover:bg-yellow-300 text-slate-950 shadow-md active:scale-95'
                    : 'bg-white/5 text-gray-500 border border-transparent cursor-not-allowed'
                }`}
              >
                <span>{t.buy}</span>
                <span className="font-mono text-[11px]">({item.cost} 🥥)</span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          id="btn_close_shop"
          onClick={onClose}
          className="px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
        >
          {t.exit}
        </button>
      </div>
    </div>
  );
};

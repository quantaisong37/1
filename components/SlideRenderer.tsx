import React from 'react';
import { SlideContent, BrandTheme } from '../types';

interface SlideRendererProps {
  slide: SlideContent;
  bgImage?: string;
  isGeneratingImage?: boolean;
  onGenerateImage?: () => void;
  isExporting?: boolean;
  isLastSlide?: boolean;
  customQrCode?: string | null;
  onUploadQrCode?: () => void;
}

// Exported for reuse in PosterRenderer
export const SunburstQRCode: React.FC<{ image?: string | null; onUpload?: () => void }> = ({ image, onUpload }) => {
  return (
    <div 
      onClick={onUpload}
      className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center bg-white rounded-2xl shadow-2xl p-2 cursor-pointer group hover:ring-4 hover:ring-rose-500 transition-all"
    >
      {image ? (
        // Render the actual user uploaded image
        <img 
          src={image} 
          alt="Scan QR Code" 
          className="w-full h-full object-contain rounded-xl"
        />
      ) : (
        // Fallback Placeholder encouraging upload
        <div className="w-full h-full border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 bg-gray-50 group-hover:bg-rose-50 transition-colors">
           <svg className="w-12 h-12 mb-2 text-gray-300 group-hover:text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
           </svg>
           <span className="text-xs font-bold uppercase">点击上传原版二维码</span>
           <span className="text-[10px] text-center px-4 mt-1">请上传您提供的放射状二维码图片以确保可扫描</span>
        </div>
      )}
      
      {/* Hover overlay for instruction if image exists */}
      {image && (
        <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-white text-sm font-bold flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
              更换图片
            </span>
        </div>
      )}
    </div>
  );
};

export const SlideRenderer: React.FC<SlideRendererProps> = ({ 
  slide, 
  bgImage, 
  isGeneratingImage = false,
  onGenerateImage,
  isExporting = false,
  isLastSlide = false,
  customQrCode,
  onUploadQrCode
}) => {
  
  // Theme configuration tailored for the brands
  const themeStyles = {
    [BrandTheme.ESPOIR]: {
      // Espoir: Chic, Professional, Deep Red/Black accent
      bg: "bg-zinc-950",
      text: "text-white",
      accent: "text-red-500",
      border: "border-red-600",
      font: "font-sans",
      overlay: "bg-gradient-to-r from-black/95 via-zinc-900/80 to-transparent",
      bulletColor: "bg-red-600",
      logoColor: "text-white"
    },
    [BrandTheme.ROMAND]: {
      // Rom&nd: Young, Viral, Pink/Soft/Pastel
      bg: "bg-rose-50",
      text: "text-slate-800",
      accent: "text-rose-500",
      border: "border-rose-300",
      font: "font-sans",
      overlay: "bg-gradient-to-br from-white/95 via-rose-50/85 to-transparent",
      bulletColor: "bg-rose-400",
      logoColor: "text-slate-800"
    },
    [BrandTheme.BUSINESS]: {
      // Business/WeChat: Trust, Emerald/Green (WeChat color reference), Clean
      bg: "bg-slate-900",
      text: "text-white",
      accent: "text-emerald-400",
      border: "border-emerald-500",
      font: "font-sans",
      overlay: "bg-gradient-to-bl from-slate-950 via-slate-900/90 to-slate-800/60",
      bulletColor: "bg-emerald-500",
      logoColor: "text-white"
    },
    [BrandTheme.INTRO]: {
      // High impact intro
      bg: "bg-black",
      text: "text-white",
      accent: "text-rose-400",
      border: "border-white",
      font: "font-serif",
      overlay: "bg-black/60",
      bulletColor: "bg-rose-500",
      logoColor: "text-white"
    }
  };

  const currentTheme = themeStyles[slide.theme] || themeStyles[BrandTheme.INTRO];
  
  // Default placeholder if no AI image is generated yet
  const displayImage = bgImage || (
    slide.theme === BrandTheme.ESPOIR ? "https://images.unsplash.com/photo-1596462502278-27bfdd403348?q=80&w=1920&auto=format&fit=crop" : // Red/Black Makeup
    slide.theme === BrandTheme.ROMAND ? "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?q=80&w=1920&auto=format&fit=crop" : // Soft Pink
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1920&auto=format&fit=crop" // Business
  );

  return (
    <div className={`relative w-full h-full overflow-hidden flex flex-col justify-center ${currentTheme.bg}`}>
      
      {/* Background Image Layer */}
      <div className="absolute inset-0 z-0">
        <img 
          src={displayImage} 
          alt="Slide Background" 
          crossOrigin="anonymous" 
          className="w-full h-full object-cover transition-all duration-1000 ease-in-out opacity-90"
        />
        {/* Theme Overlay */}
        <div className={`absolute inset-0 ${currentTheme.overlay}`}></div>
      </div>

      {/* Brand Logos - Fixed Corners */}
      {/* Updated: Removed mix-blend-overlay for better visibility on generated images, added drop-shadow */}
      <div className={`absolute top-6 left-6 md:left-12 z-20 ${currentTheme.logoColor || 'text-white'} select-none pointer-events-none drop-shadow-lg`}>
        {/* Espoir Logo - Stylized Text */}
        <div className="font-sans font-bold text-2xl md:text-3xl tracking-tighter uppercase opacity-90" style={{ fontFamily: 'Arial Black, sans-serif' }}>espoir</div>
      </div>

      <div className={`absolute top-6 right-6 md:right-12 z-20 ${currentTheme.logoColor || 'text-white'} select-none pointer-events-none drop-shadow-lg`}>
        {/* rom&nd Logo - Stylized Text */}
        <div className="font-sans font-medium text-2xl md:text-3xl tracking-wide lowercase opacity-90" style={{ fontFamily: 'Arial, sans-serif' }}>rom&nd</div>
      </div>

      {/* Controls (Moved to Bottom Right to avoid Logo overlap) */}
      {!isExporting && onGenerateImage && (
        <div className="absolute bottom-24 md:bottom-6 right-6 z-30 flex gap-2">
           <button 
             onClick={(e) => { e.stopPropagation(); onGenerateImage(); }}
             disabled={isGeneratingImage}
             className={`px-4 py-2 rounded-full backdrop-blur-md bg-black/30 border border-white/20 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/20 transition-all flex items-center gap-2 ${isGeneratingImage ? 'animate-pulse cursor-wait' : ''}`}
           >
             {isGeneratingImage ? (
               <>
                 <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
                 设计中...
               </>
             ) : (
               <>
                 <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                 重绘背景 (AI)
               </>
             )}
           </button>
        </div>
      )}

      {/* Content Content Layer */}
      <div className={`relative z-10 px-6 md:px-32 max-w-7xl mx-auto w-full flex flex-col md:flex-row items-center ${currentTheme.text}`}>
        
        {/* Text Content Section */}
        <div className={`w-full ${isLastSlide ? 'md:w-1/2' : 'w-full'}`}>
            {/* Brand Tag */}
            <div className={`inline-block mb-8 border-b-2 ${currentTheme.border} pb-2 text-sm tracking-[0.2em] uppercase font-bold opacity-90`}>
            {slide.theme === BrandTheme.ESPOIR ? 'Espoir 艾丝珀 • 专业彩妆' : 
                slide.theme === BrandTheme.ROMAND ? 'Rom&nd 罗曼 • 潮流美学' : 
                slide.theme === BrandTheme.BUSINESS ? '微信小程序 • 商业计划' : '品牌战略提案'}
            </div>

            {/* Title */}
            <h1 className={`text-3xl md:text-6xl font-bold mb-6 leading-tight tracking-tight drop-shadow-xl ${currentTheme.font}`}>
            {slide.title}
            </h1>

            {/* Subtitle */}
            <h2 className={`text-lg md:text-2xl ${currentTheme.accent} mb-8 font-medium italic max-w-5xl drop-shadow-lg`}>
            {slide.subtitle}
            </h2>

            {/* Bullets */}
            <div className="space-y-4 md:space-y-6">
            {slide.bullets.map((point, idx) => (
                <div key={idx} className="flex items-start gap-3 md:gap-6 group">
                <span className={`flex-shrink-0 w-2 h-2 mt-2 md:mt-3 rounded-full ${currentTheme.bulletColor} ring-4 ring-white/10 ${!isExporting ? 'group-hover:ring-white/30' : ''} transition-all`}></span>
                <p className="text-base md:text-xl font-light leading-relaxed max-w-4xl drop-shadow-md">
                    {point}
                </p>
                </div>
            ))}
            </div>

            {/* Calculation Card if present */}
            {slide.calculation && (
              <div className={`mt-8 p-4 rounded-xl border ${currentTheme.border} bg-white/10 backdrop-blur-md max-w-md`}>
                 <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 ${currentTheme.accent}`}>{slide.calculation.title}</h3>
                 <div className="space-y-3">
                    {slide.calculation.items.map((item, idx) => (
                      <div key={idx} className={`flex justify-between items-center p-2 rounded ${item.highlight ? 'bg-white/20 font-bold text-lg shadow-sm' : 'text-sm opacity-80'}`}>
                        <span>{item.label}</span>
                        <span className={item.highlight ? currentTheme.accent : ''}>{item.value}</span>
                      </div>
                    ))}
                 </div>
              </div>
            )}
        </div>

        {/* QR Code Section (Only on Last Slide) */}
        {isLastSlide && (
             <div className="w-full md:w-1/2 flex flex-col items-center justify-center mt-12 md:mt-0 md:pl-12 animate-fade-in-up">
                 <div className="transform hover:scale-105 transition-transform duration-500">
                    <SunburstQRCode image={customQrCode} onUpload={onUploadQrCode} />
                 </div>
                 <div className="mt-8 text-center">
                    <p className="text-2xl font-bold text-white mb-2">立即扫码加入</p>
                    <p className="text-white/60 text-sm">开启您的美妆分销事业</p>
                 </div>
             </div>
        )}

        {/* Footer */}
        {slide.footerText && !isLastSlide && (
           <div className="mt-12 md:absolute md:-bottom-24 md:left-32 text-xs opacity-60 uppercase tracking-widest font-semibold flex items-center gap-2 pb-24 md:pb-0">
             <span className={`w-8 h-[1px] ${currentTheme.bg === 'bg-rose-50' ? 'bg-black' : 'bg-white'}`}></span>
             {slide.footerText}
           </div>
        )}
      </div>
    </div>
  );
};

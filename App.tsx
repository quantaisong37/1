import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateDeckContent, generateSlideImage } from './services/geminiService';
import { exportToPdf, exportPosterToImage } from './services/exportService';
import { PresentationData, SlideContent, GeneratedImage, BrandTheme } from './types';
import { SlideRenderer } from './components/SlideRenderer';
import { PosterRenderer } from './components/PosterRenderer';

// --- DEFAULT ASSETS FOR PARTNER MODE ---
// High-quality fallback images so partners don't need AI generation
const DEFAULT_ASSETS = {
  ESPOIR_BG: "https://images.unsplash.com/photo-1596462502278-27bfdd403348?q=80&w=1920&auto=format&fit=crop", // Dark Red Velvet
  ROMAND_BG: "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?q=80&w=1920&auto=format&fit=crop", // Soft Pink
  TITLE: "少女之香合伙人计划",
  DUMMY_DATA: {
    title: "少女之香合伙人计划",
    slides: [] // We don't need slides for poster mode, but keeping structure valid
  } as PresentationData
};

// --- FALLBACK DATA (Smart Backup for when API Fails) ---
const FALLBACK_PRESENTATION_DATA: PresentationData = {
  title: "少女之香 | 2024 中国区战略规划",
  slides: [
    {
      id: 1,
      title: "少女之香",
      subtitle: "Espoir & Rom&nd 中国区官方总代理 • 微信生态合伙人计划",
      bullets: ["韩妆双巨头入驻", "官方正品保障", "零门槛分销裂变", "开启美业新蓝海"],
      theme: BrandTheme.INTRO,
      visualPrompt: "Luxury cosmetic branding intro",
      footerText: "2024 STRATEGIC PARTNERSHIP"
    },
    {
      id: 2,
      title: "ESPOIR 艾丝珀",
      subtitle: "专业彩妆 • 极致丝绒 • 韩国第一底妆品牌",
      bullets: ["Be Velvet 丝绒红气垫：销量突破百万", "专为亚洲肌肤研发的专业底妆", "深受韩国化妆师与明星喜爱", "高端质感，重新定义专业彩妆"],
      theme: BrandTheme.ESPOIR,
      visualPrompt: "Espoir red velvet cushion texture",
      footerText: "PROFESSIONAL MAKEUP BRAND"
    },
    {
      id: 3,
      title: "Rom&nd 罗曼",
      subtitle: "色彩专家 • 果汁唇釉 • 现象级潮流品牌",
      bullets: ["Juicy Lasting Tint：打造玻璃水光唇", "精准捕捉 Z 世代审美", "高频联名，引爆社交媒体话题", "性价比之王，复购率极高"],
      theme: BrandTheme.ROMAND,
      visualPrompt: "Romand juicy tint pink texture",
      footerText: "TRENDY K-BEAUTY"
    },
    {
      id: 4,
      title: "商业模式革新",
      subtitle: "微信小程序 • 社交电商新纪元",
      bullets: ["去中心化：无需囤货，无需发货", "私域流量：自购省钱，分享赚钱", "自动绑定：分享二维码即刻锁定粉丝", "数字化运营：后台自动结算佣金"],
      theme: BrandTheme.BUSINESS,
      visualPrompt: "Digital wechat commerce abstract",
      footerText: "BUSINESS MODEL INNOVATION"
    },
    {
      id: 5,
      title: "高额佣金政策",
      subtitle: "最高 30% 零售分润 • 让分享更有价值",
      bullets: ["一级合伙人：自卖/直推获得 30% 佣金", "团队裂变：下级销售获得 8% 管理津贴", "透明结算：每一笔收益清晰可见", "提现秒到：微信钱包直接入账"],
      theme: BrandTheme.BUSINESS,
      visualPrompt: "Financial growth graph",
      footerText: "COMMISSION POLICY",
      calculation: {
        title: "收益演示：红气垫 (¥150)",
        items: [
          { label: "商品售价", value: "¥150", highlight: false },
          { label: "一级佣金 (30%)", value: "¥45", highlight: true },
          { label: "二级津贴 (8%)", value: "¥12", highlight: false }
        ]
      }
    },
    {
      id: 6,
      title: "立即加入",
      subtitle: "扫描二维码 • 开启您的美妆事业",
      bullets: ["长按识别右侧二维码", "完善信息注册合伙人", "获取您的专属推广海报", "开始第一笔躺赚收益"],
      theme: BrandTheme.INTRO,
      visualPrompt: "Call to action luxury background",
      footerText: "JOIN US NOW"
    }
  ]
};

// --- HELPER COMPONENT FOR SCALING PREVIEW ---
// Fix: Use a more robust containment strategy with absolute positioning and strict aspect ratio
const ScaledPosterPreview: React.FC<{
  bgImageEspoir?: string;
  bgImageRomand?: string;
  qrCodeImage?: string | null;
  onUploadQrCode?: () => void;
}> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      
      // Target dimensions
      const targetW = 1080;
      const targetH = 1920;
      
      // Add a 20px buffer padding
      const availableW = clientWidth - 40;
      const availableH = clientHeight - 40;

      const scaleX = availableW / targetW;
      const scaleY = availableH / targetH;
      
      // Fit completely within the container
      setScale(Math.min(scaleX, scaleY));
    };

    // Initial
    handleResize();
    // Watch
    window.addEventListener('resize', handleResize);
    // Use ResizeObserver for more robust container detection
    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full flex items-center justify-center bg-zinc-900/50 backdrop-blur-sm overflow-hidden p-4"
    >
       {/* Wrapper that scales */}
       <div 
         style={{ 
           width: '1080px', 
           height: '1920px', 
           transform: `scale(${scale})`,
           transformOrigin: 'center center',
           boxShadow: '0 50px 100px -20px rgba(0,0,0,0.7)',
           borderRadius: '0px'
         }}
         className="flex-shrink-0 bg-black"
       >
          <PosterRenderer {...props} />
       </div>
    </div>
  );
};


const App: React.FC = () => {
  const [data, setData] = useState<PresentationData | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [viewMode, setViewMode] = useState<'landing' | 'presentation' | 'poster'>('landing');
  
  // Store generated images mapped by slide ID (or theme for Partner Mode)
  const [generatedImages, setGeneratedImages] = useState<Record<number, string>>({});
  const [generatingImages, setGeneratingImages] = useState<Record<number, boolean>>({});

  // Partner Mode State (Uses default images)
  const [isPartnerMode, setIsPartnerMode] = useState(false);

  // Store custom QR Code
  const [qrCodeImage, setQrCodeImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- AI GENERATION FLOW (Admin) ---
  const handleGenerateDeck = useCallback(async () => {
    setLoading(true);
    setError(null);
    setIsPartnerMode(false);
    try {
      const deckData = await generateDeckContent();
      setData(deckData);
      setCurrentSlideIndex(0);
      setViewMode('presentation');
    } catch (err: any) {
      console.warn("AI Generation failed, switching to Fallback Mode:", err);
      // 2. FALLBACK MECHANISM
      setData(FALLBACK_PRESENTATION_DATA);
      setCurrentSlideIndex(0);
      setViewMode('presentation');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleGenerateImage = async (slide: SlideContent) => {
    if (generatingImages[slide.id]) return;

    setGeneratingImages(prev => ({ ...prev, [slide.id]: true }));
    try {
      const imageUrl = await generateSlideImage(slide.visualPrompt, slide.theme);
      setGeneratedImages(prev => ({ ...prev, [slide.id]: imageUrl }));
    } catch (e) {
      console.error("Image gen failed", e);
    } finally {
      setGeneratingImages(prev => ({ ...prev, [slide.id]: false }));
    }
  };

  // --- PARTNER MODE FLOW (Fast) ---
  const handlePartnerMode = () => {
    setIsPartnerMode(true);
    setData(DEFAULT_ASSETS.DUMMY_DATA); // Set dummy data to satisfy types
    setViewMode('poster');
  };

  // Helper to get correct background image
  const getThemeImage = (theme: BrandTheme) => {
    if (isPartnerMode) {
      // Return high-quality defaults instantly
      if (theme === BrandTheme.ESPOIR) return DEFAULT_ASSETS.ESPOIR_BG;
      if (theme === BrandTheme.ROMAND) return DEFAULT_ASSETS.ROMAND_BG;
      return DEFAULT_ASSETS.ESPOIR_BG;
    }
    
    // AI Mode: find generated image
    if (!data) return undefined;
    const slide = data.slides.find(s => s.theme === theme);
    if (slide && generatedImages[slide.id]) return generatedImages[slide.id];
    
    // AI Mode Fallback
    if (theme === BrandTheme.ESPOIR) return DEFAULT_ASSETS.ESPOIR_BG;
    if (theme === BrandTheme.ROMAND) return DEFAULT_ASSETS.ROMAND_BG;
    return undefined;
  };

  // --- EXPORT HANDLERS ---
  const handleExportPdf = async () => {
    if (!data) return;
    setIsExporting(true);
    try {
      await exportToPdf(data, generatedImages, qrCodeImage);
      alert("PDF 导出成功！您可以将其发送到微信文件传输助手进行分享。");
    } catch (e) {
      console.error(e);
      alert("导出失败，请重试。");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPoster = async () => {
    setIsExporting(true);
    try {
        const imgEspoir = getThemeImage(BrandTheme.ESPOIR);
        const imgRomand = getThemeImage(BrandTheme.ROMAND);
        await exportPosterToImage(imgEspoir, imgRomand, qrCodeImage);
    } catch (e) {
        console.error(e);
        alert("海报导出失败，请重试。");
    } finally {
        setIsExporting(false);
    }
  };

  // --- QR UPLOAD HANDLERS ---
  const handleQrUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setQrCodeImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerQrUpload = () => {
    fileInputRef.current?.click();
  };

  // --- NAVIGATION ---
  const nextSlide = () => {
    if (!data || isPartnerMode) return;
    setCurrentSlideIndex((prev) => (prev + 1) % data.slides.length);
  };

  const prevSlide = () => {
    if (!data || isPartnerMode) return;
    setCurrentSlideIndex((prev) => (prev - 1 + data.slides.length) % data.slides.length);
  };

  // Keyboard navigation
  useEffect(() => {
    if (viewMode !== 'presentation') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [data, viewMode]);

  // --- RENDER: LANDING SCREEN ---
  if (viewMode === 'landing' && !loading) {
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center relative overflow-hidden">
        {/* Background Animation */}
        <div className="absolute inset-0 z-0">
           <img src={DEFAULT_ASSETS.ESPOIR_BG} className="w-full h-full object-cover opacity-30 scale-105 animate-pulse" style={{ animationDuration: '10s' }} alt="bg" crossOrigin="anonymous" />
           <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
        </div>
        
        <div className="z-10 text-center max-w-4xl px-6 w-full animate-fade-in-up">
          <div className="mb-6 flex items-center justify-center gap-4 opacity-80">
             <span className="text-white font-bold tracking-tighter uppercase">ESPOIR</span>
             <span className="h-4 w-[1px] bg-red-500"></span>
             <span className="text-white font-medium lowercase">rom&nd</span>
          </div>

          <h1 className="text-5xl md:text-8xl font-bold text-white mb-6 tracking-tight drop-shadow-2xl">
            少女之香
          </h1>
          <p className="text-rose-400 text-xl md:text-2xl font-bold mb-4 tracking-[0.3em] uppercase">中国总代理 • 合伙人招募</p>
          
          <div className="max-w-2xl mx-auto mb-12 p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
             <p className="text-gray-200 text-lg font-light leading-relaxed">
               欢迎加入我们的微信小程序分销体系。<br/>
               这里提供专业的品牌素材，助您一键生成专属推广海报。
             </p>
          </div>
          
          <div className="flex flex-col md:flex-row gap-6 justify-center w-full max-w-lg mx-auto">
            {/* PARTNER BUTTON (PRIMARY) */}
            <button 
              onClick={handlePartnerMode}
              className="group relative w-full px-8 py-5 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold tracking-widest text-lg rounded-xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(225,29,72,0.4)] flex items-center justify-center gap-3"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
              <span>我是合伙人<br/><span className="text-xs font-normal opacity-90 normal-case tracking-normal">立即制作我的海报</span></span>
            </button>

            {/* ADMIN BUTTON (SECONDARY) */}
            <button 
              onClick={handleGenerateDeck}
              className="w-full px-8 py-5 bg-black/50 hover:bg-white/10 border border-white/20 text-gray-300 font-bold tracking-widest text-sm rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
              <span>策划新方案<br/><span className="text-xs font-normal opacity-70 normal-case tracking-normal">Admin AI Tool</span></span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER: LOADING SCREEN ---
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-t-2 border-rose-500 border-solid rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-serif tracking-widest animate-pulse text-rose-100">AI 正在策划中...</h2>
        <p className="text-gray-500 mt-2 text-sm">正在分析 Espoir & Rom&nd 最新数据</p>
      </div>
    );
  }

  // --- RENDER: MAIN APP ---
  const currentSlide = data?.slides[currentSlideIndex];
  const isLastSlide = currentSlideIndex === (data?.slides.length || 0) - 1;

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row bg-black text-white overflow-hidden">
      
      {/* Hidden File Input for QR */}
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleQrUpload}
        accept="image/*"
        className="hidden"
      />

      {/* --- SIDEBAR --- */}
      <div className="w-full md:w-80 bg-[#111] flex-shrink-0 flex flex-row md:flex-col border-r border-white/5 z-20 shadow-2xl">
        <div className="p-6 md:p-8 flex-1 md:flex-none flex flex-col justify-center md:justify-start">
          
          {/* Header Info */}
          <div className="mb-6 hidden md:block">
            <h3 className="font-bold text-2xl text-rose-500 leading-none mb-2">少女之香</h3>
            <p className="text-xs text-gray-500 uppercase tracking-widest">Partner Tool v2.0</p>
          </div>

          {/* Quick Actions Title */}
          <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3 hidden md:block">操作面板</p>

          {/* Upload QR Button */}
          <button 
            onClick={triggerQrUpload}
            className={`w-full py-4 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-3 transition-all border
              ${qrCodeImage 
                ? 'bg-emerald-900/30 border-emerald-800 text-emerald-400 hover:bg-emerald-900/50' 
                : 'bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${qrCodeImage ? 'bg-emerald-500 text-black' : 'bg-gray-700'}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
            </div>
            <div className="text-left">
              <span className="block">{qrCodeImage ? "已上传二维码" : "上传我的二维码"}</span>
              <span className="block text-[10px] opacity-60 font-normal">{qrCodeImage ? "点击更换" : "必须上传才能生效"}</span>
            </div>
          </button>

          {/* Download Button */}
          <button 
            onClick={viewMode === 'presentation' ? handleExportPdf : handleExportPoster}
            disabled={isExporting || (viewMode === 'poster' && !qrCodeImage)} 
            className={`mt-4 w-full py-4 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-3 transition-all shadow-lg
              ${isExporting 
                ? 'bg-gray-800 text-gray-500 cursor-wait' 
                : (viewMode === 'poster' && !qrCodeImage)
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-rose-900/50'}`}
          >
            {isExporting ? (
               <>
                 <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                 <span>正在处理...</span>
               </>
            ) : (
               <>
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                 <span>{viewMode === 'presentation' ? '导出 PDF 方案' : '保存海报图片'}</span>
               </>
            )}
          </button>

          {viewMode === 'poster' && !qrCodeImage && (
             <p className="text-center text-xs text-rose-500 mt-2 animate-pulse">请先上传二维码</p>
          )}

          {/* Mode Switcher */}
          {!isPartnerMode && (
            <div className="mt-8 pt-6 border-t border-white/5 hidden md:block">
              <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">预览模式</p>
              <div className="flex bg-black/40 rounded-lg p-1 border border-white/5">
                <button 
                  onClick={() => setViewMode('presentation')}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${viewMode === 'presentation' ? 'bg-zinc-800 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  PPT
                </button>
                <button 
                  onClick={() => setViewMode('poster')}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${viewMode === 'poster' ? 'bg-zinc-800 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  海报
                </button>
              </div>
            </div>
          )}

          <button onClick={() => setViewMode('landing')} className="mt-auto pt-6 text-xs text-gray-600 hover:text-white flex items-center gap-2 transition-colors md:mt-8">
             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
             返回首页
          </button>
        </div>
      </div>

      {/* --- MAIN VIEW AREA --- */}
      <div className="flex-1 relative h-full w-full bg-[#050505] flex items-center justify-center overflow-hidden">
        
        {viewMode === 'presentation' && data ? (
          <>
            <SlideRenderer 
              slide={currentSlide!} 
              bgImage={getThemeImage(currentSlide!.theme)}
              isGeneratingImage={!!generatingImages[currentSlide!.id]}
              onGenerateImage={() => handleGenerateImage(currentSlide!)}
              isLastSlide={isLastSlide}
              customQrCode={qrCodeImage}
              onUploadQrCode={triggerQrUpload}
            />
            {/* Nav Arrows */}
            <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 p-4 text-white/20 hover:text-white transition-all z-20 hidden md:block"><span className="text-4xl">‹</span></button>
            <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 p-4 text-white/20 hover:text-white transition-all z-20 hidden md:block"><span className="text-4xl">›</span></button>
          </>
        ) : (
          /* Scaled Poster View */
          <ScaledPosterPreview 
             bgImageEspoir={getThemeImage(BrandTheme.ESPOIR)}
             bgImageRomand={getThemeImage(BrandTheme.ROMAND)}
             qrCodeImage={qrCodeImage}
             onUploadQrCode={triggerQrUpload}
          />
        )}

      </div>
    </div>
  );
};

export default App;
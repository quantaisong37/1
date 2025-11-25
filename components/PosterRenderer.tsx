import React from 'react';

interface PosterRendererProps {
  bgImageEspoir?: string;
  bgImageRomand?: string;
  qrCodeImage?: string | null;
  onUploadQrCode?: () => void;
  isExporting?: boolean;
}

export const PosterRenderer: React.FC<PosterRendererProps> = ({
  bgImageEspoir,
  bgImageRomand,
  qrCodeImage,
  onUploadQrCode,
  isExporting = false
}) => {
  // Use the Espoir image as the main background for that premium dark look
  const background = bgImageEspoir || "https://images.unsplash.com/photo-1596462502278-27bfdd403348?q=80&w=1920&auto=format&fit=crop";

  return (
    <div 
      id="poster-node"
      className="relative w-full h-full bg-[#09090b] overflow-hidden font-sans select-none flex flex-col text-white"
      style={{ width: '1080px', height: '1920px' }}
    >
      {/* === BACKGROUND LAYER (Matches PPT) === */}
      <div className="absolute inset-0 z-0">
         <img 
            src={background} 
            className="w-full h-full object-cover opacity-40" 
            crossOrigin="anonymous" 
            alt="Background" 
         />
         {/* Dark Gradient Overlay for readability */}
         <div className="absolute inset-0 bg-gradient-to-b from-black via-[#09090b]/90 to-black"></div>
      </div>

      {/* === CONTENT LAYER === */}
      {/* UPDATE: Reduced top padding from 80px to 50px to lift the whole header section */}
      <div className="relative z-10 w-full h-full flex flex-col items-center pt-[50px] pb-[100px]">
        
        {/* 1. HEADER BRANDING */}
        <div className="text-center mb-[60px]">
           <div className="flex items-center justify-center gap-6 mb-4 opacity-80">
              <span className="text-[36px] font-bold tracking-tighter uppercase" style={{ fontFamily: 'Arial, sans-serif' }}>ESPOIR</span>
              <span className="w-[2px] h-[30px] bg-red-600"></span>
              <span className="text-[36px] font-medium tracking-wide lowercase" style={{ fontFamily: 'Arial, sans-serif' }}>rom&nd</span>
           </div>
           
           {/* UPDATE: Increased negative margin to -30px to pull title closer to logos */}
           <h1 className="text-[120px] font-bold leading-none tracking-tight mb-6 text-white drop-shadow-2xl mt-[-30px]" style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}>
             少女之香
           </h1>
           
           <div className="inline-block border border-white/30 bg-white/5 backdrop-blur-sm px-8 py-3 rounded-full">
             <span className="text-[32px] tracking-[0.3em] uppercase text-gray-200">中国总代理 • 官方授权</span>
           </div>
        </div>

        {/* 2. MAIN TITLE */}
        <div className="mb-[60px] text-center">
            <h2 className="text-[60px] font-bold text-white mb-2 leading-tight">
               <span className="text-emerald-400">微信小程序</span> 合伙人招募
            </h2>
            <div className="w-[200px] h-[4px] bg-gradient-to-r from-transparent via-red-600 to-transparent mx-auto mt-6"></div>
        </div>

        {/* 3. COMMISSION CARDS (The Business Model) */}
        <div className="w-[880px] flex flex-col gap-6">
            
            {/* SCENARIO A: LEVEL 1 (Hero Card) */}
            <div className="w-full bg-gradient-to-r from-[#2a0a0a] to-[#450a0a] border border-red-900/50 rounded-[40px] p-10 flex justify-between items-center shadow-2xl relative overflow-hidden h-[260px]">
                {/* Decorative glow */}
                <div className="absolute right-[-50px] top-[-50px] w-[300px] h-[300px] bg-red-600 blur-[120px] opacity-20"></div>
                
                {/* UPDATE: Added pb-4 to force content UP visually inside the centered flex container */}
                <div className="flex flex-col justify-center h-full pb-4">
                    <div className="text-[#ef4444] text-[24px] font-bold tracking-widest uppercase mb-2">Scenario A</div>
                    <div className="text-[64px] font-bold leading-none mb-2">一级合伙人</div>
                    <div className="text-[32px] text-gray-400 leading-tight">自购 / 直销收益</div>
                </div>
                
                {/* UPDATE: Added pb-4 here as well for the 30% number */}
                <div className="text-right z-10 flex flex-col justify-center h-full pb-4">
                    <div className="flex items-baseline justify-end">
                        <span className="text-[140px] font-bold leading-none text-white tracking-tighter">30</span>
                        <span className="text-[60px] font-medium text-[#ef4444] ml-2 leading-none">%</span>
                    </div>
                    <div className="text-[24px] text-red-400 font-bold uppercase tracking-wider mt-4">High Commission</div>
                </div>
            </div>

            {/* SCENARIO B: LEVEL 2 (Split Card) */}
            <div className="w-full bg-gray-900/60 border border-gray-800 rounded-[40px] p-10 relative">
                 <div className="text-gray-400 text-[24px] font-bold tracking-widest uppercase mb-8 text-center">Scenario B: 团队裂变模式</div>
                 
                 <div className="flex items-center justify-between">
                     {/* Manager Box */}
                     {/* UPDATE: Added pb-4 to lift content inside the box */}
                     <div className="flex-1 bg-black/40 border border-emerald-900/30 rounded-[30px] h-[300px] flex flex-col items-center justify-center pb-4">
                        <span className="text-[28px] text-gray-400 mb-4">一级 (介绍人)</span>
                        <span className="text-[100px] font-bold text-emerald-400 leading-none mb-4">8<span className="text-[40px] leading-none">%</span></span>
                        <span className="text-[24px] text-emerald-600 font-bold bg-emerald-900/20 px-4 py-1 rounded-full">管理津贴</span>
                     </div>

                     {/* Arrow Icon */}
                     {/* UPDATE: Added pb-4 to align arrow with lifted boxes */}
                     <div className="px-6 opacity-50 flex items-center justify-center h-[300px] pb-4">
                        <svg className="w-[60px] h-[60px] text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                     </div>

                     {/* Agent Box */}
                     {/* UPDATE: Added pb-4 to lift content inside the box */}
                     <div className="flex-1 bg-black/40 border border-gray-800 rounded-[30px] h-[300px] flex flex-col items-center justify-center pb-4">
                        <span className="text-[28px] text-gray-400 mb-4">二级 (代理商)</span>
                        <span className="text-[100px] font-bold text-rose-400 leading-none mb-4">22<span className="text-[40px] leading-none">%</span></span>
                        <span className="text-[24px] text-rose-600 font-bold bg-rose-900/20 px-4 py-1 rounded-full">销售佣金</span>
                     </div>
                 </div>

                 {/* Bottom Summary Bar */}
                 {/* UPDATE: Reduced margin-top slightly to keep it snug */}
                 <div className="mt-6 text-center bg-white/5 rounded-xl py-4">
                    <p className="text-[28px] text-gray-300">
                       一级合伙人总计可获得团队销售额的 <span className="text-emerald-400 font-bold">8%</span> 躺赚收益
                    </p>
                 </div>
            </div>
        </div>

        {/* 4. FOOTER (QR ONLY) */}
        {/* Removed Phone Number pill */}
        {/* Added mt-auto to push QR to bottom, but added mb-12 for safe spacing */}
        <div className="mt-auto mb-[50px] w-full flex flex-col items-center">
            
            {/* QR Code Container */}
            <div className="relative group cursor-pointer" onClick={onUploadQrCode}>
               {/* Scan Me Label */}
               <div className="absolute -top-[60px] left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                  <span className="text-[24px] text-gray-400 tracking-[0.5em] uppercase animate-pulse">Scan to Join</span>
               </div>

               <div className="w-[340px] h-[340px] bg-white p-4 rounded-[30px] shadow-2xl">
                 {qrCodeImage ? (
                    <img src={qrCodeImage} className="w-full h-full object-contain rounded-[20px]" alt="QR" />
                 ) : (
                    <div className="w-full h-full border-4 border-dashed border-gray-300 rounded-[20px] flex flex-col items-center justify-center text-gray-400">
                       <span className="text-[24px] font-bold">点击上传二维码</span>
                    </div>
                 )}
               </div>
               
               <div className="text-center mt-8">
                 <p className="text-[28px] text-gray-400">长按识别二维码 • 开启美丽事业</p>
               </div>
            </div>
        </div>

      </div>
    </div>
  );
};
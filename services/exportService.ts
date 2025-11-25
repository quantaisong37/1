import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { PresentationData } from '../types';
import { SlideRenderer } from '../components/SlideRenderer';
import { PosterRenderer } from '../components/PosterRenderer';

// A component that renders ALL slides vertically specifically for export
const ExportContainer: React.FC<{ data: PresentationData; images: Record<number, string>; customQrCode?: string | null }> = ({ data, images, customQrCode }) => {
  return React.createElement('div', { style: { width: '1280px', background: '#000' } },
    data.slides.map((slide, index) => 
      React.createElement('div', {
        key: slide.id,
        style: { width: '1280px', height: '720px', position: 'relative' },
        className: "export-slide-node"
      },
      React.createElement(SlideRenderer, {
        slide: slide,
        bgImage: images[slide.id],
        isGeneratingImage: false,
        isExporting: true,
        isLastSlide: index === data.slides.length - 1,
        customQrCode: customQrCode
      })
      )
    )
  );
};

// Poster export container
const PosterExportContainer: React.FC<{ 
    bgImageEspoir?: string;
    bgImageRomand?: string;
    qrCodeImage?: string | null;
}> = ({ bgImageEspoir, bgImageRomand, qrCodeImage }) => {
    return React.createElement('div', { 
        style: { width: '1080px', height: '1920px', position: 'relative', overflow: 'hidden', background: '#09090b' },
        id: "poster-export-root"
    },
        React.createElement(PosterRenderer, {
            bgImageEspoir,
            bgImageRomand,
            qrCodeImage,
            isExporting: true
        })
    );
};

export const exportToPdf = async (data: PresentationData, images: Record<number, string>, customQrCode?: string | null): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.top = '-9999px';
      container.style.left = '-9999px';
      container.style.zIndex = '-1';
      document.body.appendChild(container);

      const root = ReactDOM.createRoot(container);
      root.render(React.createElement(ExportContainer, { data, images, customQrCode }));

      setTimeout(async () => {
        try {
          const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4'
          });

          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          const slideNodes = container.querySelectorAll('.export-slide-node');
          
          for (let i = 0; i < slideNodes.length; i++) {
            const node = slideNodes[i] as HTMLElement;
            const canvas = await html2canvas(node, {
              useCORS: true,
              scale: 1.5,
              backgroundColor: '#000000',
              logging: false,
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.9);
            if (i > 0) pdf.addPage();
            pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight);
          }

          pdf.save(`${data.title.replace(/\s+/g, '_')}_WeChat_Deck.pdf`);
          
          root.unmount();
          document.body.removeChild(container);
          resolve();

        } catch (err) {
          reject(err);
        }
      }, 2000);

    } catch (e) {
      reject(e);
    }
  });
};

export const exportPosterToImage = async (
    bgImageEspoir?: string,
    bgImageRomand?: string,
    qrCodeImage?: string | null
): Promise<void> => {
  return new Promise((resolve, reject) => {
      try {
          // 1. Create off-screen container with strict 1080x1920 dimensions
          const container = document.createElement('div');
          container.style.position = 'fixed'; 
          container.style.top = '0';
          container.style.left = '0';
          container.style.width = '1080px';
          container.style.height = '1920px';
          container.style.zIndex = '-9999';
          container.style.visibility = 'visible'; 
          document.body.appendChild(container);

          // 2. Render Poster into it
          const root = ReactDOM.createRoot(container);
          root.render(React.createElement(PosterExportContainer, {
              bgImageEspoir,
              bgImageRomand,
              qrCodeImage
          }));

          // 3. Wait for render & capture
          setTimeout(async () => {
              try {
                  // Ensure fonts are ready
                  await document.fonts.ready;
                  
                  const node = document.getElementById('poster-export-root');
                  if (!node) throw new Error("Poster root not found");

                  const canvas = await html2canvas(node as HTMLElement, {
                      useCORS: true,
                      scale: 2, // 2x Scale for Retina Quality (2160x3840 physical pixels)
                      width: 1080,
                      height: 1920,
                      windowWidth: 1080,
                      windowHeight: 1920,
                      x: 0,
                      y: 0,
                      scrollX: 0,
                      scrollY: 0,
                      backgroundColor: '#09090b',
                      logging: false
                  });

                  const imgData = canvas.toDataURL('image/jpeg', 1.0);
                  
                  const link = document.createElement('a');
                  link.href = imgData;
                  link.download = '少女之香_招商海报_HD.jpg';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  
                  root.unmount();
                  document.body.removeChild(container);
                  resolve();
              } catch (err) {
                  console.error("Poster export failed:", err);
                  root.unmount();
                  if (document.body.contains(container)) document.body.removeChild(container);
                  reject(err);
              }
          }, 2500); // 2.5s delay for complete safety

      } catch (err) {
          reject(err);
      }
  });
};
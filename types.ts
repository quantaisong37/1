export enum BrandTheme {
  ESPOIR = 'espoir',
  ROMAND = 'romand',
  BUSINESS = 'business',
  INTRO = 'intro'
}

export interface SlideContent {
  id: number;
  title: string;
  subtitle: string;
  bullets: string[];
  theme: BrandTheme;
  visualPrompt: string; // Description for AI image generation
  footerText?: string;
  calculation?: {
    title: string;
    items: {
      label: string;
      value: string;
      highlight?: boolean;
    }[];
  };
}

export interface PresentationData {
  title: string;
  slides: SlideContent[];
}

export interface GeneratedImage {
  slideId: number;
  imageUrl: string;
}
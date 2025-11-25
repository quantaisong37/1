import { GoogleGenAI } from "@google/genai";
import { PresentationData, BrandTheme } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize client.
const getAiClient = () => new GoogleGenAI({ apiKey });

export const generateDeckContent = async (): Promise<PresentationData> => {
  const ai = getAiClient();
  
  const prompt = `
    你是一位资深的中国美妆市场品牌总监。请用【简体中文】为我生成一份专业的招商演示文稿（Pitch Deck）。

    【背景信息】
    1. 我是中国区的独家代理商，代理两个韩国品牌：
       - **Espoir (艾丝珀)**：定位专业彩妆、高端质感、深受化妆师喜爱。关键词：Be Velvet, 专业底妆, Chic Red, 丝绒哑光.
       - **Rom&nd (罗曼)**：定位年轻潮流、果汁唇釉、色彩专家。关键词：Juicy Lasting Tint, 氛围感, 少女心, 水光感.
    2. **商业模式**：
       - 运营平台：微信小程序商城 (WeChat Mini Program)。
       - 核心机制：社交电商/分销裂变 (Social Commerce)。
       - 分佣政策：用户购买并分享商品，可获得 **零售额 8% - 30% 的高额佣金**。

    【任务】
    利用 Google Search 工具查找这两个品牌在 2024-2025 年的最新热门产品和营销关键词，生成一份 8-10 页的 PPT 内容大纲。

    【输出格式要求】
    1. 必须返回纯 JSON 格式字符串。
    2. 不要包含 markdown 代码块标记 (如 \`\`\`json)。
    3. JSON 结构必须严格遵守：

    {
      "title": "PPT主标题",
      "slides": [
        {
          "id": 1,
          "title": "幻灯片标题 (简短有力)",
          "subtitle": "副标题 (一句话描述)",
          "bullets": ["关键点1", "关键点2", "关键点3", "关键点4"],
          "theme": "espoir" | "romand" | "business" | "intro",
          "visualPrompt": "给AI绘画模型的英文提示词，描述适合该页面的背景图。不要出现文字。",
          "footerText": "页脚标语",
          "calculation": {
             "title": "收益测算示例 (可选，仅用于佣金页)",
             "items": [
                { "label": "单品售价", "value": "¥100", "highlight": false },
                { "label": "您的佣金", "value": "¥30", "highlight": true }
             ]
          }
        }
      ]
    }

    【页面规划建议】
    1. **封面页 (theme: intro)**: 强调韩妆双巨头入驻微信小程序。
    2. **Espoir 品牌介绍 (theme: espoir)**: 强调专业底妆、高级感、适合打造精致妆容。
    3. **Rom&nd 品牌介绍 (theme: romand)**: 强调爆款唇釉、色彩营销、年轻用户群体。
    4. **市场痛点与机会 (theme: business)**: 为什么现在是做私域流量/微信生态的最佳时机。
    5. **我们的解决方案 (theme: business)**: 微信小程序一站式购物+分享平台。
    6. **核心商业模式 (theme: business)**: 详细介绍“自用省钱，分享赚钱”。
    7. **佣金政策 (theme: business)**: **重点强调** 8%-30% 的佣金比例，务必使用 calculation 字段举例说明收益。
    8. **立即加入/扫码页 (theme: intro)**: 最后一页必须是号召大家扫码加入。标题必须包含“扫码”或“加入”字样。

    请确保语言极具感染力，符合中国电商和美妆行业的专业术语。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    let text = response.text;
    if (!text) throw new Error("No content generated");
    
    // Manual JSON Cleanup
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Robust parsing
    const firstOpen = text.indexOf('{');
    const lastClose = text.lastIndexOf('}');
    if (firstOpen !== -1 && lastClose !== -1) {
      text = text.substring(firstOpen, lastClose + 1);
    }

    return JSON.parse(text) as PresentationData;
  } catch (error) {
    console.error("Failed to generate deck:", error);
    throw error;
  }
};

export const generateSlideImage = async (visualPrompt: string, theme: string): Promise<string> => {
  const ai = getAiClient();
  
  // Custom prompt engineering based on brand identity
  let brandInstruction = "";
  let colorPalette = "";
  
  if (theme === 'espoir') {
    brandInstruction = "High-end makeup texture, 'Espoir' brand aesthetic. Smooth red velvet fabric, liquid foundation splashes, chic black packaging elements. Professional fashion photography style. REPLICATE: Red backlit retail shelves, black metal textures.";
    colorPalette = "Deep Red, Chic Black, Gold, Beige";
  } else if (theme === 'romand') {
    brandInstruction = "Trendy K-Beauty 'Rom&nd' aesthetic. Juicy glossy texture, water tint splashes, translucent pastel acrylic blocks, fresh fruit concepts. Dreamy, soft-focus, Y2K vibe. REPLICATE: Pink acrylic island display, bright studio lighting.";
    colorPalette = "Soft Pink, Coral, Lavender, Glossy White";
  } else if (theme === 'business') {
    brandInstruction = "Modern digital business abstract, WeChat ecosystem concept. Interconnected nodes, mobile commerce interface elements, rising graphs. Clean and minimal.";
    colorPalette = "Emerald Green, Dark Slate, Tech Blue";
  } else {
    brandInstruction = "Luxury cosmetic abstract background.";
    colorPalette = "Elegant Black and Gold";
  }

  const enhancedPrompt = `
    Create a premium commercial background image for a presentation slide.
    
    BRAND CONTEXT: ${brandInstruction}
    COLOR PALETTE: ${colorPalette}
    SPECIFIC SCENE: ${visualPrompt}
    
    STYLE: 8k resolution, cinematic lighting, macro photography, depth of field.
    NEGATIVE PROMPT: Text, writing, logo, letters, watermark, human faces, messy, distorted, low resolution.
    IMPORTANT: This is a BACKGROUND for a slide. Keep the center area relatively clean for text overlay.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: enhancedPrompt }]
      },
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
        for (const part of parts) {
            if (part.inlineData) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Failed to generate image:", error);
    
    // Fallback images specifically tailored to the brand themes
    if (theme === 'espoir') {
        return "https://images.unsplash.com/photo-1596462502278-27bfdd403348?q=80&w=1920&auto=format&fit=crop"; // Red cosmetic
    }
    if (theme === 'romand') {
        return "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?q=80&w=1920&auto=format&fit=crop"; // Pink cosmetic
    }
    if (theme === 'business') {
        return "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=1920&auto=format&fit=crop"; // Business
    }
    return `https://picsum.photos/1920/1080?blur=5`;
  }
};
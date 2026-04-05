// src/App.jsx
import { useState, useRef } from 'react';
import { Upload, Download, Settings2, Trash2, Sun, Moon, ArrowDown, CheckCircle2, ImagePlus } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

const TARGET_RATIOS = {
  '1:1 (Square)': 1 / 1,
  '4:5 (Portrait)': 4 / 5,
  '9:16 (Story)': 9 / 16,
  '16:9 (Video)': 16 / 9,
  'Custom': 'custom'
};

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  
  // Pipeline State
  const[stagedImages, setStagedImages] = useState([]); 
  const [processedImages, setProcessedImages] = useState([]); 
  
  // Adjustment Controls
  const [ratio, setRatio] = useState('1:1 (Square)');
  const [customW, setCustomW] = useState(1080);
  const[customH, setCustomH] = useState(1350);
  const [bgColor, setBgColor] = useState('#000000');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  // 1. Upload to Staging
  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      originalName: file.name
    }));
    
    setStagedImages(prev =>[...prev, ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeStagedImage = (id) => setStagedImages(stagedImages.filter(img => img.id !== id));
  const removeProcessedImage = (id) => setProcessedImages(processedImages.filter(img => img.id !== id));

  // 2. Process & Move to Output
  const processToOutput = async () => {
    setIsProcessing(true);
    
    // Determine Target Ratio mathematically
    let targetRatioValue = TARGET_RATIOS[ratio];
    if (ratio === 'Custom') {
      targetRatioValue = customW / customH;
    }

    const newlyProcessed = await Promise.all(stagedImages.map(async (imgObj) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');

          const imgRatio = img.width / img.height;
          let canvasWidth = img.width;
          let canvasHeight = img.height;

          // Calculate Padding
          if (imgRatio > targetRatioValue) {
            canvasWidth = img.width;
            canvasHeight = img.width / targetRatioValue;
          } else {
            canvasHeight = img.height;
            canvasWidth = img.height * targetRatioValue;
          }

          canvas.width = canvasWidth;
          canvas.height = canvasHeight;

          // Fill Background
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);

          // Draw Image Centered
          const x = (canvasWidth - img.width) / 2;
          const y = (canvasHeight - img.height) / 2;
          ctx.drawImage(img, x, y, img.width, img.height);

          resolve({ 
            id: Math.random().toString(36).substr(2, 9), 
            url: canvas.toDataURL('image/jpeg', 0.95),
            originalName: imgObj.originalName
          });
        };
        img.src = imgObj.preview;
      });
    }));

    setProcessedImages(prev => [...newlyProcessed, ...prev]);
    setStagedImages([]); // Clear staging area so upload box returns
    setIsProcessing(false);
  };

  // 3. Download All Processed
  const downloadAll = () => {
    processedImages.forEach((img) => {
      const link = document.createElement('a');
      link.href = img.url;
      const ratioName = ratio === 'Custom' ? `${customW}x${customH}` : ratio.split(' ')[0];
      link.download = `AspectFit_${ratioName}_${img.originalName}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  // Dynamic CSS Aspect Ratio mapping
  const getDynamicStyle = () => {
    if (ratio === 'Custom') return { aspectRatio: `${customW} / ${customH}`, backgroundColor: bgColor };
    if (ratio.includes('1:1')) return { aspectRatio: '1 / 1', backgroundColor: bgColor };
    if (ratio.includes('4:5')) return { aspectRatio: '4 / 5', backgroundColor: bgColor };
    if (ratio.includes('9:16')) return { aspectRatio: '9 / 16', backgroundColor: bgColor };
    if (ratio.includes('16:9')) return { aspectRatio: '16 / 9', backgroundColor: bgColor };
    return { backgroundColor: bgColor };
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-300 bg-[#F4F4F5] dark:bg-[#1A1D24] text-[#2D2D2D] dark:text-[#E2E8F0] overflow-x-hidden">
      
      {/* HEADER */}
      <header className="w-full px-4 md:px-6 py-4 md:py-6 flex flex-col items-center justify-center border-b border-gray-200 dark:border-[#2B2F36] bg-white/80 dark:bg-[#222630]/80 backdrop-blur-md sticky top-0 z-50 shadow-sm relative">
        <button onClick={toggleTheme} className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-white/5 transition-colors">
          {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
        </button>

        <div className="flex items-center gap-2 md:gap-3 mb-1">
          <h1 className="font-serif text-2xl md:text-4xl font-bold tracking-tight">AspectFit</h1>
        </div>
        <div className="text-[10px] md:text-sm font-sans font-medium tracking-widest uppercase mt-1 opacity-70">
          - Created By <span className="font-black text-blue-600 dark:text-blue-400"> Ram Bapat -</span>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col items-center p-3 md:p-8 w-full max-w-5xl mx-auto gap-6 md:gap-8">
        
        {/* HERO TEXT (Instructional Flow) */}
        <div className="text-center mt-2 max-w-2xl px-2">
          <h2 className="text-2xl md:text-4xl font-serif font-bold mb-3 md:mb-4">Fix Your Framing.</h2>
          <p className="text-xs md:text-base opacity-80 leading-relaxed font-medium">
            Stop platforms from cropping your photos.<br className="hidden md:block"/>
            <span className="text-blue-600 dark:text-blue-400">Upload Images</span> 
            <span className="mx-2 opacity-50">→</span> 
            <span className="text-blue-600 dark:text-blue-400">Pick Ratio & Color</span> 
            <span className="mx-2 opacity-50">→</span> 
            <span className="text-blue-600 dark:text-blue-400">Export & Download</span>
          </p>
        </div>

        <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFiles} />

        {/* --- ALWAYS VISIBLE: SETTINGS CONTROL BAR --- */}
        <div className="w-full bg-white dark:bg-[#222630] p-4 md:p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-[#2B2F36] flex flex-col lg:flex-row items-center justify-between gap-6 z-10 relative">
          
          {/* Ratio Selector & Custom Inputs */}
          <div className="flex flex-col md:flex-row items-center gap-3 md:gap-4 w-full lg:w-auto">
            <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest opacity-50 whitespace-nowrap">Target Ratio</span>
            
            <div className="flex flex-col md:flex-row items-center gap-3 w-full">
              <div className="flex flex-wrap justify-center bg-gray-100 dark:bg-[#1A1D24] p-1 md:p-1.5 rounded-xl gap-1 w-full md:w-auto">
                {Object.keys(TARGET_RATIOS).map((r) => (
                  <button 
                    key={r} onClick={() => setRatio(r)}
                    className={`px-2 py-1.5 md:px-3 md:py-2 text-[11px] md:text-sm font-semibold rounded-lg transition-all flex-1 md:flex-none ${ratio === r ? 'bg-white dark:bg-[#2D323E] shadow-sm text-blue-600 dark:text-blue-400' : 'opacity-60 hover:opacity-100 hover:bg-gray-200 dark:hover:bg-white/5'}`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              {/* Custom Ratio Inputs (Appears only when 'Custom' is selected) */}
              {ratio === 'Custom' && (
                <div className="flex items-center gap-2 animate-in fade-in zoom-in bg-gray-100 dark:bg-[#1A1D24] p-1.5 rounded-xl">
                  <input type="number" value={customW} onChange={e => setCustomW(Number(e.target.value) || 1)} className="w-14 md:w-16 p-1 md:p-1.5 text-xs md:text-sm font-bold border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-[#222630] text-center focus:outline-none focus:border-blue-500" placeholder="W"/>
                  <span className="opacity-50 text-xs font-bold">x</span>
                  <input type="number" value={customH} onChange={e => setCustomH(Number(e.target.value) || 1)} className="w-14 md:w-16 p-1 md:p-1.5 text-xs md:text-sm font-bold border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-[#222630] text-center focus:outline-none focus:border-blue-500" placeholder="H"/>
                </div>
              )}
            </div>
          </div>

          {/* Color & Export Button */}
          <div className="flex items-center gap-4 md:gap-6 w-full lg:w-auto justify-between lg:justify-start pt-4 lg:pt-0 border-t border-gray-200 dark:border-white/10 lg:border-none">
            <div className="flex items-center gap-2 md:gap-3">
              <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest opacity-50">Padding</span>
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 md:w-10 md:h-10 rounded-lg cursor-pointer p-0 border-2 border-gray-200 dark:border-gray-700 shadow-sm" />
            </div>
            
            <button 
              onClick={processToOutput} 
              disabled={stagedImages.length === 0 || isProcessing}
              className="bg-blue-600 text-white px-4 py-2.5 md:px-6 md:py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-600/20 text-xs md:text-sm whitespace-nowrap"
            >
               {isProcessing ? 'Processing...' : 'Export to Output'} <ArrowDown className="w-4 h-4"/>
            </button>
          </div>
        </div>

        {/* --- DYNAMIC WORKSPACE (Upload Box OR Live Preview) --- */}
        <div className="w-full">
          {stagedImages.length === 0 ? (
            
            /* EMPTY STATE: BIG UPLOAD BOX */
            <div 
              onClick={() => fileInputRef.current.click()}
              className="w-full aspect-video md:aspect-[32/9] bg-white dark:bg-[#222630] border-2 border-dashed border-gray-300 dark:border-[#3A3F4B] rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all shadow-sm group animate-in fade-in zoom-in duration-300"
            >
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-100 dark:bg-[#1A1D24] rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-sm">
                <Upload className="w-6 h-6 md:w-8 md:h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="font-semibold text-sm md:text-xl">Click to upload images</span>
              <span className="text-xs md:text-sm opacity-50 mt-1">Supports JPG, PNG, WEBP</span>
            </div>

          ) : (

            /* STAGED STATE: LIVE PREVIEW GALLERY */
            <div className="w-full flex flex-col gap-4 animate-in slide-in-from-bottom-4 duration-300">
              
              <div className="flex items-center justify-between gap-4 border-b border-gray-200 dark:border-[#2B2F36] pb-3">
                <div className="flex items-center gap-2 md:gap-3">
                  <h2 className="text-base md:text-xl font-serif font-bold text-blue-600 dark:text-blue-400">Live Preview</h2>
                  <span className="text-xs md:text-sm font-sans font-normal opacity-50">({stagedImages.length} images)</span>
                </div>
                <button onClick={() => fileInputRef.current.click()} className="text-blue-600 dark:text-blue-400 font-semibold text-xs md:text-sm hover:underline flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 md:px-3 md:py-1.5 rounded-lg transition-colors">
                  <ImagePlus className="w-3 h-3 md:w-4 md:h-4"/> Add More
                </button>
              </div>

              {/* Preview Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mt-2">
                {stagedImages.map((img) => (
                  <div key={img.id} className="relative flex flex-col items-center w-full">
                    {/* Dynamic Aspect Ratio applied via inline styles */}
                    <div 
                      className={`w-full rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-white/10 transition-all duration-300 relative group`}
                      style={getDynamicStyle()}
                    >
                      <img src={img.preview} alt="Preview" className="w-full h-full object-contain pointer-events-none" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button onClick={() => removeStagedImage(img.id)} className="p-2 md:p-3 bg-rose-500 text-white rounded-full hover:scale-110 transition-transform shadow-lg">
                          <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                        </button>
                      </div>
                    </div>
                    <span className="text-[10px] md:text-xs font-mono opacity-50 mt-2 truncate w-full text-center px-1">{img.originalName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* --- OUTPUT AREA --- */}
        {processedImages.length > 0 && (
          <div className="w-full flex flex-col gap-4 animate-in slide-in-from-bottom-8 duration-500 mt-2 md:mt-4 pt-6 md:pt-8 border-t-2 border-dashed border-gray-200 dark:border-[#3A3F4B]">
            
            <div className="flex items-center justify-between gap-4 border-b border-gray-200 dark:border-[#2B2F36] pb-3 md:pb-4">
              <h2 className="text-base md:text-xl font-serif font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-emerald-500"/>
                <span className="text-emerald-600 dark:text-emerald-400">Output Gallery</span>
              </h2>
              
              <div className="flex gap-3 md:gap-4 items-center">
                <button onClick={() => setProcessedImages([])} className="text-gray-500 font-semibold text-[10px] md:text-sm hover:text-rose-500 transition-colors">Clear All</button>
                <button onClick={downloadAll} className="bg-black dark:bg-white text-white dark:text-black px-3 py-2 md:px-4 md:py-2 rounded-lg font-bold text-[10px] md:text-sm flex items-center gap-1.5 md:gap-2 hover:opacity-80 transition-opacity shadow-md">
                  <Download className="w-3 h-3 md:w-4 md:h-4"/> Download All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 bg-gray-100 dark:bg-[#1A1D24] p-3 md:p-6 rounded-2xl border border-gray-200 dark:border-[#2B2F36]">
              {processedImages.map((img) => (
                <div key={img.id} className="relative flex flex-col items-center">
                  <div className="w-full aspect-square bg-white dark:bg-[#222630] border border-gray-200 dark:border-[#3A3F4B] rounded-xl flex items-center justify-center overflow-hidden shadow-sm group">
                    <img src={img.url} alt="Processed" className="w-full h-full object-contain checkerboard-bg" />
                    
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 md:gap-3 items-center justify-center">
                      <a href={img.url} download={`AspectFit_${ratio === 'Custom' ? 'Custom' : ratio.split(' ')[0]}_${img.originalName}`} className="p-1.5 md:p-2 bg-white text-black rounded-full hover:scale-110 transition-transform" title="Download">
                        <ArrowDown className="w-3 h-3 md:w-4 md:h-4" />
                      </a>
                      <button onClick={() => removeProcessedImage(img.id)} className="p-1.5 md:p-2 bg-rose-500 text-white rounded-full hover:scale-110 transition-transform" title="Remove">
                        <Trash2 className="w-3 h-3 md:w-4 md:h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="w-full px-4 md:px-6 py-4 md:py-6 border-t border-gray-200 dark:border-[#2B2F36] bg-white/80 dark:bg-[#222630]/80 backdrop-blur-md flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4 z-20 mt-auto">
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-5 text-center md:text-left">
          <span className="text-xs md:text-sm font-serif italic opacity-80">
            Engineered by <span className="font-bold not-italic">Ram Bapat</span>
          </span>
          <span className="hidden md:inline-block w-1 h-1 rounded-full bg-current opacity-50"></span>
          <span className="flex items-center gap-1.5 md:gap-2 px-2 py-0.5 md:px-3 md:py-1 rounded-full text-[9px] md:text-xs font-bold tracking-widest uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-2.5 h-2.5 md:w-3 md:h-3"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            Open Source
          </span>
        </div>
        
        <div className="flex items-center gap-3 md:gap-4">
          <a href="https://linkedin.com/in/ram-bapat-barrsum-diamos" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 md:gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[10px] md:text-xs font-bold tracking-widest uppercase transition-all shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 md:w-4 md:h-4"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
            <span className="hidden sm:inline">Connect</span>
          </a>
          <a href="https://github.com/Barrsum/AspectFit" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 md:gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-full bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-black dark:text-white border border-gray-200 dark:border-white/10 text-[10px] md:text-xs font-bold tracking-widest uppercase transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 md:w-4 md:h-4"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
            <span className="hidden sm:inline">Source</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
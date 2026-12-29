import React, { useRef, useState } from "react";
import { Share2, Link2, Check } from "lucide-react";
import "./VidexNewsEditor.css";

export default function VidexNewsEditor() {
  const [background, setBackground] = useState("");
  const [logo, setLogo] = useState("");
  const [reporter, setReporter] = useState("");
  const [headline, setHeadline] = useState("BREAKING NEWS: Latest Updates");
  const [ticker1, setTicker1] = useState("LATEST NEWS • DEVELOPMENTS • PUBLIC UPDATES");
  const [ticker2, setTicker2] = useState("VIDEX NEWS • PEOPLE • ISSUES • SOLUTIONS");
  const [channel, setChannel] = useState("VIDEX NEWS");
  const [reporterName, setReporterName] = useState("News Reporter");
  const [fontSize, setFontSize] = useState(42);
  const [ticker1FontSize, setTicker1FontSize] = useState(24);
  const [ticker2FontSize, setTicker2FontSize] = useState(24);
  const [textColor, setTextColor] = useState("#ffffff");
  const [bgColor, setBgColor] = useState("#b40016");
  const [borderStyle, setBorderStyle] = useState<'solid' | 'dashed' | 'double'>('solid');
  const [borderColor, setBorderColor] = useState("#ffffff");
  const [headlineX, setHeadlineX] = useState(50);
  const [headlineY, setHeadlineY] = useState(47);
  const [live, setLive] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showGridLines, setShowGridLines] = useState(true);
  const [gridStep, setGridStep] = useState(5);
  const [snapshots, setSnapshots] = useState<string[]>([]);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [copyToast, setCopyToast] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef(false);

  const upload = (setter: React.Dispatch<React.SetStateAction<string>>) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    setter(URL.createObjectURL(file));
  };

  const startDrag = (e: React.PointerEvent) => {
    dragRef.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const moveDrag = (e: React.PointerEvent) => {
    if (!dragRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    let rawX = ((e.clientX - rect.left) / rect.width) * 100;
    let rawY = ((e.clientY - rect.top) / rect.height) * 100;

    if (snapToGrid) {
      // Snap to specified grid step (e.g. 5%)
      rawX = Math.round(rawX / gridStep) * gridStep;
      rawY = Math.round(rawY / gridStep) * gridStep;

      // Magnetic snap directly to horizontal center
      if (Math.abs(rawX - 50) <= gridStep / 2) {
        rawX = 50;
      }
    }

    setHeadlineX(Math.max(5, Math.min(95, Math.round(rawX * 10) / 10)));
    setHeadlineY(Math.max(5, Math.min(75, Math.round(rawY * 10) / 10)));
  };

  const stopDrag = () => {
    dragRef.current = false;
  };

  const handleShare = async (e: React.MouseEvent | React.PointerEvent) => {
    e.stopPropagation();
    const shareData = {
      title: `${channel} - ${headline}`,
      text: `📢 ${headline}\n\n• ${ticker1}\n• ${ticker2}\n\nCreated with Videx News Graphics Studio`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.log("Share failed or was canceled:", err);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.title}\n\n${shareData.text}\n${shareData.url}`);
        setShareFeedback("Copied to clipboard!");
        setTimeout(() => setShareFeedback(null), 2500);
      } catch {
        setShareFeedback("Sharing not supported");
        setTimeout(() => setShareFeedback(null), 2500);
      }
    }
  };

  const handleCopyLink = async (e: React.MouseEvent | React.PointerEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setCopyToast("News URL copied to clipboard!");
      setTimeout(() => {
        setCopiedLink(false);
        setCopyToast(null);
      }, 3000);
    } catch {
      try {
        const input = document.createElement("input");
        input.value = window.location.href;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        setCopiedLink(true);
        setCopyToast("News URL copied to clipboard!");
        setTimeout(() => {
          setCopiedLink(false);
          setCopyToast(null);
        }, 3000);
      } catch {
        setCopyToast("Failed to copy URL");
        setTimeout(() => setCopyToast(null), 2500);
      }
    }
  };

  const applyPreset = (presetName: string) => {
    if (presetName === 'Breaking News') {
      setHeadline('BREAKING NEWS: Urgent Global Update');
      setTicker1('LIVE UPDATES • DEVELOPMENTS • PUBLIC ALERTS');
      setTicker2('URGENT BULLETIN • SECURITY & POLICY');
      setFontSize(46);
      setTextColor('#ffffff');
      setBgColor('#b40016');
    } else if (presetName === 'Weather') {
      setHeadline('SEVERE WEATHER ADVISORY: Storm Warning');
      setTicker1('METEOROLOGICAL BULLETIN • TEMPERATURES • WIND SPEEDS');
      setTicker2('RAIN & SNOW FORECAST • PREPAREDNESS');
      setFontSize(42);
      setTextColor('#ffffff');
      setBgColor('#0284c7');
    } else if (presetName === 'Interview') {
      setHeadline('SPECIAL INTERVIEW: Exclusive Conversation Live');
      setTicker1('EXPERT ANALYSIS • DISCUSSION • Q&A SESSION');
      setTicker2('STUDIO GUEST • LIVE BROADCAST');
      setFontSize(40);
      setTextColor('#ffffff');
      setBgColor('#7c3aed');
    } else if (presetName === 'Full-Screen') {
      setHeadline('SPECIAL REPORT: Comprehensive Special Coverage');
      setTicker1('IN-DEPTH INVESTIGATION • GLOBAL PERSPECTIVES');
      setTicker2('DOCUMENTARY SERIES • EXCLUSIVE FOOTAGE');
      setFontSize(48);
      setTextColor('#ffffff');
      setBgColor('#0f172a');
    }
  };

  const exportPNG = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drawImage = (src: string, x: number, y: number, w: number, h: number) =>
      new Promise<void>((resolve) => {
        if (!src) return resolve();
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, x, y, w, h);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });

    ctx.fillStyle = "#07152d";
    ctx.fillRect(0, 0, 1920, 1080);

    if (background) {
      await drawImage(background, 0, 0, 1920, 1080);
    }

    // Header
    ctx.fillStyle = "#061637";
    ctx.fillRect(0, 0, 1920, 125);

    if (logo) await drawImage(logo, 1550, 12, 300, 100);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 52px Arial";
    ctx.fillText(channel, 55, 82);

    if (live) {
      ctx.fillStyle = "#e00024";
      ctx.fillRect(55, 145, 180, 65);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 40px Arial";
      ctx.fillText("LIVE", 90, 190);
    }

    // Headline
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 720, 1920, 115);

    if (borderStyle) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderStyle === 'double' ? 6 : 3;
      if (borderStyle === 'dashed') {
        ctx.setLineDash([16, 10]);
      } else {
        ctx.setLineDash([]);
      }
      ctx.strokeRect(0, 720, 1920, 115);
      ctx.setLineDash([]);
    }

    ctx.fillStyle = textColor;
    ctx.font = `bold ${fontSize * 1.5}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText(headline, 960, 795, 1800);
    ctx.textAlign = "left";

    // Reporter profile
    if (reporter) await drawImage(reporter, 45, 850, 110, 110);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px Arial";
    ctx.fillText(reporterName, 180, 920);

    // Two ticker lines
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 965, 1920, 55);
    ctx.fillRect(0, 1020, 1920, 60);

    ctx.fillStyle = "#061637";
    ctx.font = `bold ${ticker1FontSize}px Arial`;
    ctx.fillText(ticker1, 40, 1003, 1840);
    ctx.fillStyle = "#e00024";
    ctx.font = `bold ${ticker2FontSize}px Arial`;
    ctx.fillText(ticker2, 40, 1060, 1840);

    const dataUrl = canvas.toDataURL("image/png");
    setSnapshots(prev => [dataUrl, ...prev.slice(0, 9)]);

    const link = document.createElement("a");
    link.download = "videx-news-graphic.png";
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="videx-editor">
      <h2>VIDEX NEWS – Graphics Studio</h2>

      <div className="videx-workspace grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_280px]" style={{ display: 'grid', gridTemplateColumns: '300px minmax(0, 1fr) 280px', gap: '22px' }}>
        <div className="videx-controls">
          <h3>Upload Images</h3>

          <label>Background Image</label>
          <input type="file" accept="image/*"
            onChange={upload(setBackground)} />

          <label>Channel Logo</label>
          <input type="file" accept="image/*"
            onChange={upload(setLogo)} />

          <label>Reporter Photo</label>
          <input type="file" accept="image/*"
            onChange={upload(setReporter)} />

          <hr />
          <h3>News Content</h3>

          <label>Channel Name</label>
          <input value={channel}
            onChange={e => setChannel(e.target.value)} />

          <label>Headline Text</label>
          <textarea value={headline}
            onChange={e => setHeadline(e.target.value)} />

          <label>Reporter Name</label>
          <input value={reporterName}
            onChange={e => setReporterName(e.target.value)} />

          <div className="flex items-center justify-between mt-2">
            <label className="m-0">Ticker Line 1 ({ticker1FontSize}px)</label>
            <div className="flex items-center gap-1">
              <button 
                type="button" 
                onClick={() => setTicker1FontSize(s => Math.max(14, s - 2))}
                className="px-2 py-0.5 bg-zinc-700 text-white rounded text-xs font-bold cursor-pointer hover:bg-zinc-600"
              >-</button>
              <button 
                type="button" 
                onClick={() => setTicker1FontSize(s => Math.min(48, s + 2))}
                className="px-2 py-0.5 bg-zinc-700 text-white rounded text-xs font-bold cursor-pointer hover:bg-zinc-600"
              >+</button>
            </div>
          </div>
          <input value={ticker1}
            onChange={e => setTicker1(e.target.value)} />

          <div className="flex items-center justify-between mt-2">
            <label className="m-0">Ticker Line 2 ({ticker2FontSize}px)</label>
            <div className="flex items-center gap-1">
              <button 
                type="button" 
                onClick={() => setTicker2FontSize(s => Math.max(14, s - 2))}
                className="px-2 py-0.5 bg-zinc-700 text-white rounded text-xs font-bold cursor-pointer hover:bg-zinc-600"
              >-</button>
              <button 
                type="button" 
                onClick={() => setTicker2FontSize(s => Math.min(48, s + 2))}
                className="px-2 py-0.5 bg-zinc-700 text-white rounded text-xs font-bold cursor-pointer hover:bg-zinc-600"
              >+</button>
            </div>
          </div>
          <input value={ticker2}
            onChange={e => setTicker2(e.target.value)} />

          <hr />
          <h3>Design Settings</h3>

          <label>Preset Layouts</label>
          <select
            onChange={(e) => applyPreset(e.target.value)}
            className="w-full p-2 mb-3 rounded-lg border border-zinc-700 bg-zinc-900 text-white text-xs font-bold"
            defaultValue="Breaking News"
          >
            <option value="Breaking News">Breaking News</option>
            <option value="Weather">Weather</option>
            <option value="Interview">Interview</option>
            <option value="Full-Screen">Full-Screen</option>
          </select>

          <label>Headline Font Size: {fontSize}px</label>
          <input type="range" min="20" max="70"
            value={fontSize}
            onChange={e => setFontSize(+e.target.value)} />

          <label>Headline Colour</label>
          <input type="color" value={textColor}
            onChange={e => setTextColor(e.target.value)} />

          <label>Headline Background</label>
          <input type="color" value={bgColor}
            onChange={e => setBgColor(e.target.value)} />

          <label>Headline Border Style</label>
          <select
            value={borderStyle}
            onChange={(e) => setBorderStyle(e.target.value as 'solid' | 'dashed' | 'double')}
            className="w-full p-2 mb-2 rounded-lg border border-zinc-700 bg-zinc-900 text-white text-xs font-bold"
          >
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
            <option value="double">Double</option>
          </select>

          <label>Headline Border Colour</label>
          <input 
            type="color" 
            value={borderColor}
            onChange={e => setBorderColor(e.target.value)} 
          />

          <label className="flex items-center gap-2 cursor-pointer mt-2">
            <input type="checkbox" checked={live}
              onChange={e => setLive(e.target.checked)} />
            Show LIVE Badge
          </label>

          <hr />
          <h3>Grid & Alignment</h3>

          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={snapToGrid}
              onChange={e => setSnapToGrid(e.target.checked)} 
            />
            Snap Headline to Grid
          </label>

          <label className="flex items-center gap-2 cursor-pointer mt-1">
            <input 
              type="checkbox" 
              checked={showGridLines}
              onChange={e => setShowGridLines(e.target.checked)} 
            />
            Show Grid Overlay
          </label>

          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-zinc-400">Grid Step:</span>
            <div className="flex items-center gap-1">
              {[2.5, 5, 10].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setGridStep(step)}
                  className={`px-2 py-0.5 rounded text-xs font-bold ${
                    gridStep === step 
                      ? 'bg-red-600 text-white' 
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                  style={{ width: 'auto', marginTop: 0 }}
                >
                  {step}%
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => { setHeadlineX(50); setHeadlineY(47); }}
            className="w-full mt-2 py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
            style={{ width: '100%', marginTop: '8px' }}
          >
            🎯 Center Headline (50%, 47%)
          </button>

          <button onClick={exportPNG}>
            Download News Graphic PNG
          </button>
        </div>

        <div className="videx-preview">
          <div className="flex items-center justify-between mb-2">
            <h3 className="m-0">Live Screen Preview – 16:9</h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
              X: {headlineX}% • Y: {headlineY}% {snapToGrid && '• SNAPPED'}
            </span>
          </div>

          <div className="videx-stage" ref={stageRef}>
            {/* Visual Alignment Grid Overlay */}
            {showGridLines && (
              <div 
                className="videx-grid-overlay pointer-events-none absolute inset-0 z-[1] select-none"
                aria-hidden="true"
              >
                <svg className="w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="videxGridPattern" width={`${gridStep}%`} height={`${gridStep}%`} patternUnits="userSpaceOnUse">
                      <path d="M 1000 0 L 0 0 0 1000" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="0.5" strokeDasharray="2,2" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#videxGridPattern)" />
                  {/* Center vertical guideline */}
                  <line x1="50%" y1="0" x2="50%" y2="100%" stroke="rgba(239, 68, 68, 0.65)" strokeWidth="1.2" strokeDasharray="4,4" />
                  {/* Center horizontal guideline */}
                  <line x1="0" y1="50%" x2="100%" y2="50%" stroke="rgba(239, 68, 68, 0.45)" strokeWidth="1.2" strokeDasharray="4,4" />
                </svg>
              </div>
            )}

            {background && (
              <img className="videx-background"
                src={background} alt="News background" />
            )}

            <div className="videx-header">
              <strong>{channel}</strong>
              {logo && <img src={logo} alt="Channel logo" />}
            </div>

            {live && <div className="videx-live">● LIVE</div>}

            {reporter && (
              <img className="videx-reporter"
                src={reporter} alt="Reporter" />
            )}

            <div
              className="videx-headline"
              style={{
                left: `${headlineX}%`,
                top: `${headlineY}%`,
                color: textColor,
                fontSize: `clamp(12px, ${fontSize / 12}vw, ${fontSize}px)`,
                backgroundColor: bgColor,
                borderStyle: borderStyle,
                borderColor: borderColor,
                borderWidth: borderStyle === 'double' ? '5px' : '2.5px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={stopDrag}
              onPointerCancel={stopDrag}
            >
              <span>{headline}</span>
              <div className="videx-headline-btn-group" onPointerDown={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className={`videx-headline-share-btn ${copiedLink ? 'bg-emerald-600/90 text-white border-emerald-300' : ''}`}
                  title="Copy Link"
                  aria-label="Copy news link to clipboard"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleCopyLink}
                >
                  {copiedLink ? <Check size={15} className="text-emerald-300 stroke-[2.5]" /> : <Link2 size={15} />}
                </button>
                <button
                  type="button"
                  className="videx-headline-share-btn"
                  title="Share layout"
                  aria-label="Share headline layout"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleShare}
                >
                  <Share2 size={15} />
                </button>
              </div>
              {shareFeedback && (
                <span className="text-[11px] bg-black/85 text-white px-2 py-0.5 rounded shadow absolute -top-8 right-0 whitespace-nowrap font-normal pointer-events-none">
                  {shareFeedback}
                </span>
              )}
            </div>

            <div className="videx-reporter-name">
              {reporterName}
            </div>

            <div className="videx-ticker ticker-one" style={{ fontSize: `${ticker1FontSize * 0.75}px` }}>
              <span>{ticker1}　 ◆　{ticker1}</span>
            </div>
            <div className="videx-ticker ticker-two" style={{ fontSize: `${ticker2FontSize * 0.75}px` }}>
              <span>{ticker2}　 ◆　{ticker2}</span>
            </div>
          </div>

          <p className="text-xs text-zinc-500 mt-2 flex items-center justify-between">
            <span>Drag headline to reposition. Grid snapping: <strong className={snapToGrid ? "text-emerald-400" : "text-zinc-400"}>{snapToGrid ? 'Active' : 'Off'}</strong></span>
            <span className="text-zinc-400 font-mono text-[11px]">{gridStep}% grid step</span>
          </p>
        </div>

        {/* Recent Snapshots Sidebar Gallery */}
        <div className="videx-controls bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex flex-col h-full">
          <h3 className="text-sm font-black text-white uppercase tracking-wider mb-3">Recent Snapshots</h3>
          {snapshots.length === 0 ? (
            <div className="text-center py-8 text-zinc-500 text-xs italic">
              No exported graphics yet. Click &quot;Download News Graphic PNG&quot; to save snapshots here.
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[600px] pr-1">
              {snapshots.map((snap, i) => (
                <div key={i} className="group relative rounded-xl overflow-hidden border border-zinc-700 bg-zinc-950 shadow-md">
                  <img src={snap} alt={`Snapshot ${i + 1}`} className="w-full aspect-video object-cover" />
                  <div className="p-2 flex items-center justify-between bg-zinc-900/90">
                    <span className="text-[10px] font-mono text-zinc-300">Graphic #{snapshots.length - i}</span>
                    <a
                      href={snap}
                      download={`videx-graphic-${i + 1}.png`}
                      className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-[10px] font-bold uppercase"
                    >
                      Download
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Toast Notification for Copy Link */}
      {copyToast && (
        <div 
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[9999] px-4 py-3 bg-zinc-900/95 text-white rounded-2xl shadow-2xl border border-zinc-700/80 backdrop-blur-md flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-200 pointer-events-auto"
        >
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
            <Check size={15} className="stroke-[2.5]" />
          </div>
          <div>
            <p className="text-xs font-bold leading-tight text-white">{copyToast}</p>
            <p className="text-[11px] text-zinc-400 truncate max-w-xs">{window.location.href}</p>
          </div>
        </div>
      )}
    </div>
  );
}

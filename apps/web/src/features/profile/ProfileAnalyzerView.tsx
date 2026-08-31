import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  User,
  Star,
  GitFork,
  Code2,
  Sparkles,
  ArrowRight,
  Loader2,
  AlertCircle,
  Camera,
  ChevronDown,
  Download,
  Terminal,
  Monitor,
  HardDrive,
  Cpu,
  Activity,
  FileText,
  Upload,
  RotateCcw,
  Image as ImageIcon
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { useGitHubStore } from '../../app/store/githubStore.js';
import { useAppStore } from '../../app/store/appStore.js';

interface AsciiCharToken {
  char: string;
  brightness: number;
}

interface AsciiAvatarProps {
  avatarUrl: string;
  username: string;
  mode: 'ascii' | 'image';
  customImageUrl: string | null;
}

export const AsciiAvatar: React.FC<AsciiAvatarProps> = ({ avatarUrl, username, mode, customImageUrl }) => {
  const [asciiRows, setAsciiRows] = useState<AsciiCharToken[][]>([]);
  const currentSource = customImageUrl || avatarUrl;

  useEffect(() => {
    let isMounted = true;
    const img = new Image();
    if (!customImageUrl) {
      img.crossOrigin = 'anonymous';
    }
    img.src = currentSource;

    img.onload = () => {
      if (!isMounted) return;
      try {
        const width = 52;
        const height = 36;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, width, height);
        const imgData = ctx.getImageData(0, 0, width, height);
        const pixels = imgData.data;
        const chars = '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrftj1?-_+~<>i!lI;:,"^`\'. ';

        const rows: AsciiCharToken[][] = [];

        for (let y = 0; y < height; y++) {
          const row: AsciiCharToken[] = [];
          for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;
            const r = pixels[idx] || 0;
            const g = pixels[idx + 1] || 0;
            const b = pixels[idx + 2] || 0;
            const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const charIdx = Math.floor((1 - brightness) * (chars.length - 1));
            const char = chars[charIdx] || ' ';

            row.push({ char, brightness });
          }
          rows.push(row);
        }

        if (rows.length > 0) {
          setAsciiRows(rows);
        }
      } catch {
        // Fallback
      }
    };

    return () => {
      isMounted = false;
    };
  }, [currentSource]);

  const getCharStyle = (b: number): React.CSSProperties => {
    if (b > 0.8) {
      return { color: '#ffffff', textShadow: '0 0 6px var(--sfg-primary)' };
    }
    if (b > 0.6) {
      return { color: 'var(--sfg-primary)' };
    }
    if (b > 0.4) {
      return { color: 'var(--sfg-text)' };
    }
    if (b > 0.2) {
      return { color: 'var(--sfg-muted)' };
    }
    return { color: 'var(--sfg-border)', opacity: 0.4 };
  };

  return (
    <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-black/60 border border-[var(--sfg-border)] space-y-2 text-center select-none font-mono w-full">
      {mode === 'ascii' ? (
        <div className="p-4 rounded-xl bg-black/95 border border-[var(--sfg-border)] overflow-x-auto shadow-2xl w-full flex justify-center">
          {asciiRows.length > 0 ? (
            <div className="font-mono leading-[0.82] text-[9px] sm:text-[10px] md:text-[11px] font-bold whitespace-pre select-all tracking-[0.05em]">
              {asciiRows.map((row, rIdx) => (
                <div key={rIdx} className="flex justify-center">
                  {row.map((token, cIdx) => (
                    <span key={cIdx} style={getCharStyle(token.brightness)}>
                      {token.char}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <pre className="font-mono leading-tight text-xs text-[var(--sfg-primary)] font-bold">
              {`       .---.
      /     \\
     |  (o)  |
      \\  -  /
       \`---\``}
            </pre>
          )}
        </div>
      ) : (
        <div className="py-4">
          <img
            src={currentSource}
            alt={username}
            className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-4 border-[var(--sfg-primary)] object-cover shadow-2xl glow-primary"
            crossOrigin="anonymous"
          />
        </div>
      )}

      <div className="text-xs font-bold text-[var(--sfg-primary)] pt-1">
        @{username} • {customImageUrl ? 'NEOFETCH' : 'ASCII Logo'}
      </div>
    </div>
  );
};

export const ProfileAnalyzerView: React.FC = () => {
  const { searchedUsername, profileModel, loading, error, recentSearches, analyzeUsername } = useGitHubStore();
  const setActiveView = useAppStore((state) => state.setActiveView);
  const [inputVal, setInputVal] = useState(searchedUsername);
  const [exportingCard, setExportingCard] = useState<string | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [viewStyle, setViewStyle] = useState<'linux' | 'classic'>('linux');

  // Neofetch Logo Controls State (Kept OUTSIDE identityRef for clean PNG exports)
  const [avatarMode, setAvatarMode] = useState<'ascii' | 'image'>('ascii');
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const identityRef = useRef<HTMLDivElement>(null);
  const languagesRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileModel) {
      analyzeUsername(searchedUsername);
    }
  }, []);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (inputVal.trim()) {
      analyzeUsername(inputVal);
    }
  };

  const handleOpenStudio = () => {
    setActiveView('readme');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCustomImageUrl(event.target.result as string);
          setAvatarMode('ascii');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const resetToProfileAvatar = () => {
    setCustomImageUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const exportCardPng = async (ref: React.RefObject<HTMLDivElement | null>, cardName: string) => {
    if (!ref.current) return;
    setExportingCard(cardName);
    setExportMenuOpen(false);
    try {
      const dataUrl = await toPng(ref.current, {
        cacheBust: true,
        pixelRatio: 2
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${searchedUsername.toLowerCase()}_sfg_${cardName}.png`;
      a.click();
    } catch (err) {
      console.error('Failed to export card image:', err);
    } finally {
      setExportingCard(null);
    }
  };

  const exportAllCards = async () => {
    setExportMenuOpen(false);
    await exportCardPng(identityRef, 'neofetch_identity');
    await exportCardPng(languagesRef, 'htop_languages');
    await exportCardPng(skillsRef, 'skills_binary_list');
    await exportCardPng(projectsRef, 'git_log_projects');
  };

  const renderMeterBar = (percentage: number, color: string) => {
    const totalChars = 24;
    const filledChars = Math.round((percentage / 100) * totalChars);
    const emptyChars = totalChars - filledChars;
    const filledStr = '█'.repeat(filledChars);
    const emptyStr = '░'.repeat(emptyChars);

    return (
      <div className="font-mono text-xs flex items-center gap-2">
        <span style={{ color }}>{filledStr}</span>
        <span className="text-[var(--sfg-muted)]">{emptyStr}</span>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono animate-fade-in pb-12">
      {/* Top Controls Header */}
      <div className="border-b border-[var(--sfg-border)] pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-[var(--sfg-primary)] tracking-wider">GitHub Profile Analyzer</h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              LINUX TILING WM
            </span>
          </div>
          <p className="text-xs text-[var(--sfg-muted)] mt-1">
            Linux Desktop Multi-Terminal view with Neofetch ASCII profile & terminal screenshot exporters.
          </p>
        </div>

        {profileModel && (
          <div className="flex items-center gap-3">
            {/* View Style Switcher Pill */}
            <div className="flex bg-[var(--sfg-bg)] p-1 rounded-lg border border-[var(--sfg-border)] text-xs">
              <button
                onClick={() => setViewStyle('linux')}
                className={`px-3 py-1 rounded-md font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  viewStyle === 'linux'
                    ? 'bg-[var(--sfg-primary)] text-black shadow-sm'
                    : 'text-[var(--sfg-muted)] hover:text-[var(--sfg-text)]'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Linux Desktop</span>
              </button>
              <button
                onClick={() => setViewStyle('classic')}
                className={`px-3 py-1 rounded-md font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  viewStyle === 'classic'
                    ? 'bg-[var(--sfg-primary)] text-black shadow-sm'
                    : 'text-[var(--sfg-muted)] hover:text-[var(--sfg-text)]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Classic HUD</span>
              </button>
            </div>

            {/* Single Export Dropdown */}
            <div className="relative">
              <button
                onClick={() => setExportMenuOpen(!exportMenuOpen)}
                disabled={!!exportingCard}
                className="px-4 py-2 rounded-lg bg-[var(--sfg-surface)] border border-[var(--sfg-primary)] text-[var(--sfg-primary)] hover:bg-[var(--sfg-primary)] hover:text-black font-bold text-xs transition flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
              >
                {exportingCard ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                <span>Export PNG Section</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {exportMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[var(--sfg-surface)] border border-[var(--sfg-border)] shadow-2xl z-50 py-1.5 font-mono text-xs">
                  <div className="px-3 py-1.5 border-b border-[var(--sfg-border)] text-[10px] text-[var(--sfg-muted)] font-bold uppercase">
                    Export Terminal Section
                  </div>

                  <button
                    onClick={exportAllCards}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-white/10 text-[var(--sfg-primary)] font-bold transition border-b border-[var(--sfg-border)]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export All 4 Terminals (.png)</span>
                  </button>

                  <button
                    onClick={() => exportCardPng(identityRef, 'neofetch_identity')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-white/10 text-[var(--sfg-text)] transition"
                  >
                    <Terminal className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
                    <span>1. Neofetch Profile Terminal</span>
                  </button>

                  <button
                    onClick={() => exportCardPng(languagesRef, 'htop_languages')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-white/10 text-[var(--sfg-text)] transition"
                  >
                    <Activity className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
                    <span>2. htop Languages Terminal</span>
                  </button>

                  <button
                    onClick={() => exportCardPng(skillsRef, 'skills_binary_list')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-white/10 text-[var(--sfg-text)] transition"
                  >
                    <HardDrive className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
                    <span>3. Tech Stack Directory Terminal</span>
                  </button>

                  <button
                    onClick={() => exportCardPng(projectsRef, 'git_log_projects')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-white/10 text-[var(--sfg-text)] transition"
                  >
                    <Star className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
                    <span>4. Git Log Projects Terminal</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Hero Username Search Form */}
      <div className="hud-panel p-6 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <User className="w-4 h-4 text-[var(--sfg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Enter GitHub Username (e.g. FerchoDMC, torvalds, octocat)..."
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-sm text-[var(--sfg-text)] font-mono focus:outline-none focus:border-[var(--sfg-primary)] shadow-inner"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !inputVal.trim()}
            className="px-6 py-3 rounded-lg bg-[var(--sfg-primary)] text-black font-bold text-xs hover:opacity-90 transition flex items-center justify-center gap-2 disabled:opacity-50 shrink-0 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>ANALYZE PROFILE</span>
          </button>
        </form>

        {/* Recent Searches Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1">
          <span className="text-[10px] text-[var(--sfg-muted)] uppercase font-bold shrink-0">Recent:</span>
          {recentSearches.map((u) => (
            <button
              key={u}
              onClick={() => {
                setInputVal(u);
                analyzeUsername(u);
              }}
              className="px-2.5 py-1 rounded bg-[var(--sfg-bg)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)] text-xs text-[var(--sfg-text)] transition shrink-0 cursor-pointer"
            >
              @{u}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="p-16 text-center font-mono space-y-3">
          <Loader2 className="w-8 h-8 text-[var(--sfg-primary)] animate-spin mx-auto" />
          <p className="text-xs text-[var(--sfg-muted)]">Fetching GitHub profile, repositories & calculating ranking scores...</p>
        </div>
      )}

      {/* Profile Analyzed Results */}
      {!loading && profileModel && (
        <>
          {viewStyle === 'linux' ? (
            /* =========================================================
             *  LINUX TILING DESKTOP MULTI-TERMINAL VIEW
             * ========================================================= */
            <div className="space-y-6">
              {/* Linux Waybar / Status Panel */}
              <div className="px-4 py-2 rounded-xl bg-[var(--sfg-surface)] border border-[var(--sfg-border)] flex items-center justify-between text-xs font-mono text-[var(--sfg-text)] shadow-md">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 font-bold text-[var(--sfg-primary)]">
                    🐧 <span>SFG-Linux OS</span>
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="px-2 py-0.5 rounded bg-[var(--sfg-primary)]/20 text-[var(--sfg-primary)] font-bold text-[10px]">
                      1:neofetch
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/5 text-[var(--sfg-muted)] text-[10px]">2:htop</span>
                    <span className="px-2 py-0.5 rounded bg-white/5 text-[var(--sfg-muted)] text-[10px]">3:skills</span>
                    <span className="px-2 py-0.5 rounded bg-white/5 text-[var(--sfg-muted)] text-[10px]">4:git-log</span>
                  </div>
                </div>

                <div className="hidden md:flex items-center gap-4 text-[10px] text-[var(--sfg-muted)]">
                  <span className="flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-[var(--sfg-primary)]" />
                    <span>CPU: 14%</span>
                  </span>
                  <span>|</span>
                  <span className="flex items-center gap-1">
                    <Activity className="w-3 h-3 text-emerald-400" />
                    <span>RAM: 4.2GiB / 16.0GiB</span>
                  </span>
                  <span>|</span>
                  <span className="text-[var(--sfg-text)] font-semibold">
                    {new Date().toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {/* Toolbar Controls for Neofetch Logo (OUTSIDE identityRef so PNG export is clean!) */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-[var(--sfg-surface)] border border-[var(--sfg-border)] shadow-sm">
                <div className="text-xs font-bold text-[var(--sfg-text)] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[var(--sfg-primary)]" />
                  <span>Neofetch Logo Settings</span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 bg-[#161b22] p-1 rounded-lg border border-[#30363d] text-xs">
                  <button
                    type="button"
                    onClick={() => setAvatarMode('ascii')}
                    className={`px-3 py-1 rounded-md font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      avatarMode === 'ascii' ? 'bg-[var(--sfg-primary)] text-black shadow-sm' : 'text-[var(--sfg-muted)] hover:text-white'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>ASCII Art</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAvatarMode('image')}
                    className={`px-3 py-1 rounded-md font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      avatarMode === 'image' ? 'bg-[var(--sfg-primary)] text-black shadow-sm' : 'text-[var(--sfg-muted)] hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Photo Avatar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1 rounded-md font-bold transition cursor-pointer flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-[var(--sfg-text)]"
                  >
                    <Upload className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
                    <span>{customImageUrl ? 'Change Custom Image' : 'Upload Custom Image'}</span>
                  </button>

                  {customImageUrl && (
                    <button
                      type="button"
                      onClick={resetToProfileAvatar}
                      className="px-2 py-1 rounded-md text-[var(--sfg-muted)] hover:text-red-400 transition flex items-center gap-1"
                      title="Reset to profile avatar"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Terminal Window 1: Neofetch Profile Banner (Clean inside identityRef!) */}
              <div
                ref={identityRef}
                className="hud-panel rounded-xl border border-[var(--sfg-border)] bg-[#0d1117] shadow-2xl overflow-hidden font-mono"
              >
                {/* Terminal Titlebar */}
                <div className="px-4 py-2 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
                      <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block"></span>
                      <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block"></span>
                    </div>
                    <span className="text-xs text-[var(--sfg-muted)] font-bold ml-2">
                      user@sfg-linux: ~/profile/identity (neofetch)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleOpenStudio}
                      className="px-3 py-1 rounded bg-[var(--sfg-primary)] text-black text-[10px] font-bold hover:opacity-90 transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Studio</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Terminal Body: Neofetch Display */}
                <div className="p-6 grid grid-cols-1 lg:grid-cols-5 gap-6 items-center">
                  {/* Left 2 Columns: High-Res Dynamic ASCII Art Avatar */}
                  <div className="lg:col-span-2">
                    <AsciiAvatar
                      avatarUrl={profileModel.identity.avatarUrl}
                      username={profileModel.identity.username}
                      mode={avatarMode}
                      customImageUrl={customImageUrl}
                    />
                  </div>

                  {/* Right 3 Columns: Neofetch Specs List */}
                  <div className="lg:col-span-3 space-y-3 font-mono leading-relaxed">
                    <div className="text-[var(--sfg-primary)] font-bold text-base">
                      {profileModel.identity.username}@sfg-linux-desktop
                    </div>
                    <div className="text-[var(--sfg-muted)] text-xs font-bold">
                      ---------------------------------------------------
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">OS:</span>{' '}
                        <span className="text-[var(--sfg-text)]">SFG Linux x86_64</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">User:</span>{' '}
                        <span className="text-[var(--sfg-text)] font-semibold">{profileModel.identity.name || profileModel.identity.username}</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">Bio:</span>{' '}
                        <span className="text-[var(--sfg-muted)] truncate block">{profileModel.identity.bio || 'Developer'}</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">Location:</span>{' '}
                        <span className="text-[var(--sfg-text)]">{profileModel.identity.location || 'Earth'}</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">Repos:</span>{' '}
                        <span className="text-[var(--sfg-success)] font-bold text-sm">{profileModel.identity.publicRepos}</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">Followers:</span>{' '}
                        <span className="text-[var(--sfg-warning)] font-bold text-sm">{profileModel.identity.followers}</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">Total Stars:</span>{' '}
                        <span className="text-[var(--sfg-warning)] font-bold text-sm">{profileModel.stats.totalStars}</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">Main Lang:</span>{' '}
                        <span className="text-[var(--sfg-text)] font-bold">{profileModel.stats.mainLanguage}</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">Shell:</span>{' '}
                        <span className="text-[var(--sfg-text)]">zsh 5.9</span>
                      </div>
                      <div>
                        <span className="text-[var(--sfg-primary)] font-bold">WM:</span>{' '}
                        <span className="text-[var(--sfg-text)]">Hyprland (Wayland)</span>
                      </div>
                    </div>

                    {/* ANSI Color Palette Blocks */}
                    <div className="pt-4 flex items-center gap-2">
                      <span className="text-xs text-[var(--sfg-muted)] font-bold mr-1">Palette:</span>
                      <span className="w-5 h-5 bg-black rounded shadow"></span>
                      <span className="w-5 h-5 bg-red-500 rounded shadow"></span>
                      <span className="w-5 h-5 bg-green-500 rounded shadow"></span>
                      <span className="w-5 h-5 bg-yellow-500 rounded shadow"></span>
                      <span className="w-5 h-5 bg-blue-500 rounded shadow"></span>
                      <span className="w-5 h-5 bg-purple-500 rounded shadow"></span>
                      <span className="w-5 h-5 bg-cyan-500 rounded shadow"></span>
                      <span className="w-5 h-5 bg-white rounded shadow"></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid 2: htop Languages Terminal + ls Skills Terminal */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Terminal Window 2: htop / Histogram Language Breakdown */}
                <div
                  ref={languagesRef}
                  className="hud-panel rounded-xl border border-[var(--sfg-border)] bg-[#0d1117] shadow-xl overflow-hidden font-mono"
                >
                  <div className="px-4 py-2 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
                        <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block"></span>
                        <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block"></span>
                      </div>
                      <span className="text-xs text-[var(--sfg-muted)] font-bold ml-2">
                        user@sfg-linux: ~/profile/languages (htop / histogram)
                      </span>
                    </div>
                    <span className="text-[10px] text-[var(--sfg-primary)] font-bold">htop --histogram</span>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="text-[10px] text-[var(--sfg-muted)] font-bold flex justify-between border-b border-white/5 pb-1">
                      <span>COMMAND: htop --sort=languages</span>
                      <span>MAIN: {profileModel.stats.mainLanguage}</span>
                    </div>

                    {/* Vertical Histogram Bar Chart */}
                    <div className="bg-[#161b22]/60 p-4 rounded-xl border border-[#30363d] space-y-2">
                      <div className="flex justify-between items-end h-36 pt-4 px-2 gap-2 border-b border-[#30363d] pb-2">
                        {profileModel.languages.slice(0, 6).map((lang) => (
                          <div key={lang.language} className="flex-1 flex flex-col items-center h-full justify-end group">
                            <span className="text-[10px] font-bold mb-1 text-[var(--sfg-primary)] group-hover:scale-110 transition">
                              {lang.percentage}%
                            </span>
                            <div className="w-full bg-[#0d1117] rounded-t-md h-full flex items-end overflow-hidden p-0.5 border border-white/5">
                              <div
                                className="w-full rounded-t-sm transition-all duration-500 group-hover:brightness-125 shadow-lg"
                                style={{
                                  height: `${Math.max(12, lang.percentage)}%`,
                                  backgroundColor: lang.color
                                }}
                              />
                            </div>
                            <span className="text-[10px] text-[var(--sfg-muted)] font-semibold truncate max-w-[48px] mt-2 group-hover:text-[var(--sfg-text)]">
                              {lang.language}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Legend & Summary */}
                      <div className="flex flex-wrap items-center justify-between text-[10px] pt-1 text-[var(--sfg-muted)]">
                        <div className="flex flex-wrap items-center gap-3">
                          {profileModel.languages.slice(0, 4).map((lang) => (
                            <span key={lang.language} className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: lang.color }} />
                              <span className="text-[var(--sfg-text)] font-semibold">{lang.language}</span>
                            </span>
                          ))}
                        </div>
                        <span className="font-bold text-[var(--sfg-primary)]">
                          {profileModel.languages.length} Languages
                        </span>
                      </div>
                    </div>

                    {/* Horizontal Core Resource Meters */}
                    <div className="space-y-2 pt-2 border-t border-white/5">
                      <div className="text-[10px] text-[var(--sfg-muted)] uppercase font-bold">
                        CORE RESOURCE METERS:
                      </div>
                      {profileModel.languages.slice(0, 5).map((lang, idx) => (
                        <div key={lang.language} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[var(--sfg-text)] font-semibold">
                              [{idx + 1}] {lang.language} ({lang.filesCount} repos)
                            </span>
                            <span className="text-[var(--sfg-primary)] font-bold">{lang.percentage}%</span>
                          </div>
                          {renderMeterBar(lang.percentage, lang.color)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Terminal Window 3: ls -la Skills Directory */}
                <div
                  ref={skillsRef}
                  className="hud-panel rounded-xl border border-[var(--sfg-border)] bg-[#0d1117] shadow-xl overflow-hidden font-mono"
                >
                  <div className="px-4 py-2 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
                        <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block"></span>
                        <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block"></span>
                      </div>
                      <span className="text-xs text-[var(--sfg-muted)] font-bold ml-2">
                        user@sfg-linux: ~/profile/skills (ls -la)
                      </span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-bold">ls --color=always</span>
                  </div>

                  <div className="p-5 space-y-2 font-mono text-xs overflow-x-auto leading-relaxed">
                    <div className="text-[10px] text-[var(--sfg-muted)] font-bold border-b border-white/5 pb-1 flex justify-between">
                      <span>$ ls -la ~/skills/</span>
                      <span>total {profileModel.skills.length * 4 + 8}</span>
                    </div>

                    <div className="space-y-1 pt-1">
                      <div className="flex items-center gap-3 font-mono text-xs">
                        <span className="text-emerald-400 font-bold">drwxr-xr-x</span>
                        <span className="text-[var(--sfg-muted)]">3 root root</span>
                        <span className="text-[var(--sfg-primary)] w-12 text-right">4096</span>
                        <span className="text-amber-400/80">Aug 28 00:48</span>
                        <span className="text-blue-400 font-bold">.</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-xs border-b border-white/5 pb-1">
                        <span className="text-emerald-400 font-bold">drwxr-xr-x</span>
                        <span className="text-[var(--sfg-muted)]">23 root root</span>
                        <span className="text-[var(--sfg-primary)] w-12 text-right">4096</span>
                        <span className="text-amber-400/80">Aug 28 00:48</span>
                        <span className="text-blue-400 font-bold">..</span>
                      </div>

                      {profileModel.skills.map((skill, idx) => (
                        <div key={skill} className="flex items-center gap-3 font-mono text-xs hover:bg-white/5 px-1 py-0.5 rounded transition">
                          <span className="text-emerald-400 font-bold">-rwxr-xr-x</span>
                          <span className="text-[var(--sfg-muted)]">1 user sfg </span>
                          <span className="text-[var(--sfg-primary)] w-12 text-right">{((idx + 1) * 1024).toString()}</span>
                          <span className="text-amber-400/80">Aug 28 00:48</span>
                          <span className="text-[var(--sfg-text)] font-bold">{skill}*</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Terminal Window 4: git log Featured Projects */}
              <div
                ref={projectsRef}
                className="hud-panel rounded-xl border border-[var(--sfg-border)] bg-[#0d1117] shadow-xl overflow-hidden font-mono"
              >
                <div className="px-4 py-2 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
                      <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block"></span>
                      <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block"></span>
                    </div>
                    <span className="text-xs text-[var(--sfg-muted)] font-bold ml-2">
                      user@sfg-linux: ~/profile/projects (git log --ranked)
                    </span>
                  </div>
                  <span className="text-[10px] text-[var(--sfg-warning)] font-bold">git log -n 6</span>
                </div>

                <div className="p-5 space-y-4">
                  <div className="text-[10px] text-[var(--sfg-muted)] font-bold border-b border-white/5 pb-1">
                    $ git log --rank=stars --limit=6
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {profileModel.featuredProjects.map((proj, idx) => (
                      <a
                        key={proj.name}
                        href={proj.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-4 rounded-xl bg-[#161b22] border border-[#30363d] hover:border-[var(--sfg-primary)] transition space-y-3 block group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] font-bold text-amber-400">#{idx + 1}</span>
                            <h5 className="font-bold text-xs text-[var(--sfg-primary)] group-hover:underline truncate max-w-[140px]">
                              {proj.name}
                            </h5>
                          </div>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#0d1117] text-[var(--sfg-muted)] border border-[#30363d]">
                            {proj.language}
                          </span>
                        </div>

                        <p className="text-[10px] text-[var(--sfg-muted)] line-clamp-2 h-7">{proj.description}</p>

                        <div className="flex items-center gap-4 text-[10px] text-[var(--sfg-text)] pt-2 border-t border-[#30363d]">
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-amber-400" />
                            <span>{proj.stars}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <GitFork className="w-3 h-3 text-[var(--sfg-muted)]" />
                            <span>{proj.forks}</span>
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* =========================================================
             *  CLASSIC HUD VIEW
             * ========================================================= */
            <div className="space-y-6">
              {/* Identity & Main Stats Banner Card */}
              <div
                ref={identityRef}
                className="hud-panel p-6 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-6 relative"
              >
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[var(--sfg-border)]">
                  <div className="flex items-center gap-4">
                    <img
                      src={profileModel.identity.avatarUrl}
                      alt={profileModel.identity.username}
                      className="w-16 h-16 rounded-full border-2 border-[var(--sfg-primary)] glow-primary object-cover"
                      crossOrigin="anonymous"
                    />
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-[var(--sfg-text)]">
                        {profileModel.identity.name || profileModel.identity.username}
                      </h3>
                      <p className="text-xs text-[var(--sfg-primary)] font-bold">@{profileModel.identity.username}</p>
                      <p className="text-xs text-[var(--sfg-muted)] max-w-xl">{profileModel.identity.bio}</p>
                    </div>
                  </div>

                  <button
                    onClick={handleOpenStudio}
                    className="w-full md:w-auto px-5 py-2.5 rounded-lg bg-[var(--sfg-primary)] text-black font-bold text-xs hover:opacity-90 transition flex items-center justify-center gap-2 shrink-0 shadow-lg cursor-pointer"
                  >
                    <span>OPEN IN README STUDIO</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Meta Tags & Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                  <div className="p-3 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] space-y-1">
                    <span className="text-[10px] text-[var(--sfg-muted)] uppercase font-bold">Public Repos</span>
                    <p className="text-lg font-bold text-[var(--sfg-primary)]">{profileModel.identity.publicRepos}</p>
                  </div>

                  <div className="p-3 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] space-y-1">
                    <span className="text-[10px] text-[var(--sfg-muted)] uppercase font-bold">Followers</span>
                    <p className="text-lg font-bold text-[var(--sfg-success)]">{profileModel.identity.followers}</p>
                  </div>

                  <div className="p-3 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] space-y-1">
                    <span className="text-[10px] text-[var(--sfg-muted)] uppercase font-bold">Total Stars</span>
                    <p className="text-lg font-bold text-[var(--sfg-warning)]">{profileModel.stats.totalStars}</p>
                  </div>

                  <div className="p-3 rounded-lg bg-[var(--sfg-bg)] border border-[var(--sfg-border)] space-y-1">
                    <span className="text-[10px] text-[var(--sfg-muted)] uppercase font-bold">Main Language</span>
                    <p className="text-lg font-bold text-[var(--sfg-text)]">{profileModel.stats.mainLanguage}</p>
                  </div>
                </div>
              </div>

              {/* Languages Breakdown & Tech Stack */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Languages Card */}
                <div
                  ref={languagesRef}
                  className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-4 relative"
                >
                  <div className="flex items-center gap-2 border-b border-[var(--sfg-border)] pb-3">
                    <Code2 className="w-4 h-4 text-[var(--sfg-primary)]" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
                      Detected Language Breakdown
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {profileModel.languages.slice(0, 5).map((lang) => (
                      <div key={lang.language} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-[var(--sfg-text)]">{lang.language}</span>
                          <span className="text-[var(--sfg-primary)]">{lang.percentage}%</span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden bg-white/5">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skills & Tech Stack Card */}
                <div
                  ref={skillsRef}
                  className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-4 relative"
                >
                  <div className="flex items-center gap-2 border-b border-[var(--sfg-border)] pb-3">
                    <Sparkles className="w-4 h-4 text-[var(--sfg-primary)]" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
                      Extracted Tech Stack & Topics
                    </h4>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {profileModel.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-[var(--sfg-text)] hover:border-[var(--sfg-primary)] transition"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Featured Projects Ranking Card */}
              <div
                ref={projectsRef}
                className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-4 relative"
              >
                <div className="flex items-center gap-2 border-b border-[var(--sfg-border)] pb-3">
                  <Star className="w-4 h-4 text-[var(--sfg-primary)]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
                    Ranked Featured Projects
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {profileModel.featuredProjects.map((proj) => (
                    <a
                      key={proj.name}
                      href={proj.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-4 rounded-xl bg-[var(--sfg-bg)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)] transition space-y-3 block group"
                    >
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-xs text-[var(--sfg-primary)] group-hover:underline truncate max-w-[180px]">
                          {proj.name}
                        </h5>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--sfg-surface)] text-[var(--sfg-muted)] border border-[var(--sfg-border)]">
                          {proj.language}
                        </span>
                      </div>

                      <p className="text-[10px] text-[var(--sfg-muted)] line-clamp-2 h-7">{proj.description}</p>

                      <div className="flex items-center gap-4 text-[10px] text-[var(--sfg-text)] pt-2 border-t border-[var(--sfg-border)]">
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-[var(--sfg-warning)]" />
                          <span>{proj.stars}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <GitFork className="w-3 h-3 text-[var(--sfg-muted)]" />
                          <span>{proj.forks}</span>
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

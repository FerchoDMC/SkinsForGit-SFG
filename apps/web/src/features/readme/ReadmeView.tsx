import React, { useEffect, useState } from 'react';
import { Copy, Download, Eye, Layers, ArrowUp, ArrowDown, Check, Sparkles, Code } from 'lucide-react';
import { useAppStore, THEME_PRESETS } from '../../app/store/appStore.js';
import { useGitHubStore } from '../../app/store/githubStore.js';
import { BuiltinTheme, BUILTIN_THEMES } from '@sfg/shared';
import { ReadmeDocument, renderReadmeToMarkdown, createProfileReadmeFromModel, createDefaultProfileReadme } from '@sfg/readme-engine';

export const MarkdownPreview: React.FC<{ markdown: string }> = ({ markdown }) => {
  const parseInline = (text: string): React.ReactNode[] => {
    const tokens: React.ReactNode[] = [];
    let remaining = text;
    let keyCounter = 0;

    while (remaining.length > 0) {
      // 1. Image ![alt](url)
      const imgMatch = remaining.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
      if (imgMatch) {
        const [, alt, src] = imgMatch;
        tokens.push(
          <img
            key={keyCounter++}
            src={src}
            alt={alt}
            className="inline-block my-1 mr-1.5 max-h-7 object-contain align-middle shadow-sm rounded-sm"
            crossOrigin="anonymous"
          />
        );
        remaining = remaining.slice(imgMatch[0].length);
        continue;
      }

      // 2. Link [text](url)
      const linkMatch = remaining.match(/^\[([^\]]+)\]\(([^)]+)\)/);
      if (linkMatch) {
        const [, linkText, url] = linkMatch;
        tokens.push(
          <a
            key={keyCounter++}
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-[var(--sfg-primary)] hover:underline font-semibold"
          >
            {parseInline(linkText || '')}
          </a>
        );
        remaining = remaining.slice(linkMatch[0].length);
        continue;
      }

      // 3. Bold **text**
      const boldMatch = remaining.match(/^\*\*([^*]+)\*\*/);
      if (boldMatch) {
        tokens.push(
          <strong key={keyCounter++} className="font-bold text-[var(--sfg-text)]">
            {boldMatch[1]}
          </strong>
        );
        remaining = remaining.slice(boldMatch[0].length);
        continue;
      }

      // 4. Inline code `text`
      const codeMatch = remaining.match(/^`([^`]+)`/);
      if (codeMatch) {
        tokens.push(
          <code
            key={keyCounter++}
            className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 font-mono text-[11px] text-[var(--sfg-primary)]"
          >
            {codeMatch[1]}
          </code>
        );
        remaining = remaining.slice(codeMatch[0].length);
        continue;
      }

      // 5. Plain text until next token
      const nextSpecial = remaining.search(/!\[|\[|\*\*|`/);
      if (nextSpecial === -1) {
        tokens.push(remaining);
        break;
      } else if (nextSpecial === 0) {
        tokens.push(remaining[0]);
        remaining = remaining.slice(1);
      } else {
        tokens.push(remaining.slice(0, nextSpecial));
        remaining = remaining.slice(nextSpecial);
      }
    }

    return tokens;
  };

  const renderLine = (line: string, index: number) => {
    // 1. Headings
    if (line.startsWith('# ')) {
      return (
        <h1 key={index} className="text-xl font-bold border-b border-[var(--sfg-border)] pb-2 my-3 text-[var(--sfg-primary)] font-mono">
          {parseInline(line.slice(2))}
        </h1>
      );
    }
    if (line.startsWith('## ')) {
      return (
        <h2 key={index} className="text-base font-bold border-b border-[var(--sfg-border)] pb-1.5 mt-5 mb-2.5 text-[var(--sfg-text)] font-mono">
          {parseInline(line.slice(3))}
        </h2>
      );
    }
    if (line.startsWith('### ')) {
      return (
        <h3 key={index} className="text-sm font-bold mt-4 mb-2 text-[var(--sfg-primary)] font-mono">
          {parseInline(line.slice(4))}
        </h3>
      );
    }

    // 2. Blockquotes
    if (line.startsWith('> ')) {
      return (
        <blockquote key={index} className="border-l-4 border-[var(--sfg-primary)] bg-[var(--sfg-surface)]/80 pl-3.5 py-2 my-2 rounded-r text-xs italic text-[var(--sfg-text)]">
          {parseInline(line.slice(2))}
        </blockquote>
      );
    }

    // 3. Horizontal Rule
    if (line.trim() === '---' || line.trim() === '***') {
      return <hr key={index} className="border-[var(--sfg-border)] my-4" />;
    }

    // 4. Code Fence delimiters
    if (line.startsWith('```')) {
      return null;
    }

    // 5. Empty lines
    if (!line.trim()) {
      return <div key={index} className="h-1.5" />;
    }

    return (
      <div key={index} className="my-1 text-xs text-[var(--sfg-text)] font-mono leading-relaxed">
        {parseInline(line)}
      </div>
    );
  };

  const lines = markdown.split('\n');

  return (
    <div className="p-6 rounded-xl bg-[var(--sfg-bg)] border border-[var(--sfg-border)] min-h-[480px] space-y-1.5 overflow-x-auto shadow-inner">
      {lines.map((line, idx) => renderLine(line, idx))}
    </div>
  );
};

export const ReadmeView: React.FC = () => {
  const { activeThemeDefinition, currentTheme, setTheme } = useAppStore();
  const { profileModel, searchedUsername, analyzeUsername } = useGitHubStore();

  const [docState, setDocState] = useState<ReadmeDocument>(() =>
    profileModel ? createProfileReadmeFromModel(profileModel) : createDefaultProfileReadme(searchedUsername)
  );
  const [markdown, setMarkdown] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);
  const [usernameInput, setUsernameInput] = useState(searchedUsername);

  useEffect(() => {
    if (profileModel) {
      const doc = createProfileReadmeFromModel(profileModel);
      setDocState(doc);
      setMarkdown(renderReadmeToMarkdown(doc, activeThemeDefinition));
    } else {
      const doc = createDefaultProfileReadme(searchedUsername);
      setDocState(doc);
      setMarkdown(renderReadmeToMarkdown(doc, activeThemeDefinition));
    }
  }, [profileModel, activeThemeDefinition]);

  const updateDoc = (updatedDoc: ReadmeDocument) => {
    setDocState(updatedDoc);
    setMarkdown(renderReadmeToMarkdown(updatedDoc, activeThemeDefinition));
  };

  const handleToggleBlock = (index: number) => {
    const updatedBlocks = [...docState.blocks];
    if (updatedBlocks[index]) {
      updatedBlocks[index] = { ...updatedBlocks[index], enabled: !updatedBlocks[index].enabled };
      updateDoc({ ...docState, blocks: updatedBlocks });
    }
  };

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= docState.blocks.length) return;

    const updatedBlocks = [...docState.blocks];
    const temp = updatedBlocks[index]!;
    updatedBlocks[index] = updatedBlocks[targetIdx]!;
    updatedBlocks[targetIdx] = temp;

    updateDoc({ ...docState, blocks: updatedBlocks });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = 'README.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportConfig = () => {
    const json = JSON.stringify({ profile: profileModel, document: docState, theme: currentTheme }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${searchedUsername.toLowerCase()}_sfg_config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSearchUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameInput.trim()) {
      analyzeUsername(usernameInput);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono animate-fade-in pb-12">
      {/* Header */}
      <div className="border-b border-[var(--sfg-border)] pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--sfg-primary)] tracking-wider">Profile README Studio</h2>
          <p className="text-xs text-[var(--sfg-muted)] mt-1">
            Dual-panel Profile README builder with live skin previews for <span className="text-[var(--sfg-text)] font-bold">@{searchedUsername}</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--sfg-surface)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)] text-xs font-semibold transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />}
            <span>{copied ? 'Copied!' : 'Copy Markdown'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[var(--sfg-primary)] text-black font-bold text-xs hover:opacity-90 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download README.md</span>
          </button>
        </div>
      </div>

      {/* Dual Panel Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: Configuration & Section Toggles */}
        <div className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-5 lg:col-span-1">
          {/* Quick Username Switcher */}
          <form onSubmit={handleSearchUser} className="space-y-1.5">
            <label className="block text-[10px] text-[var(--sfg-muted)] uppercase font-bold">GitHub Target</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-xs text-[var(--sfg-text)] font-mono focus:outline-none focus:border-[var(--sfg-primary)]"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded bg-[var(--sfg-primary)] text-black text-xs font-bold shrink-0 cursor-pointer"
              >
                Fetch
              </button>
            </div>
          </form>

          {/* Skin Selector Dropdown */}
          <div className="space-y-1.5 border-t border-[var(--sfg-border)] pt-4">
            <label className="block text-[10px] text-[var(--sfg-muted)] uppercase font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--sfg-primary)]" />
              <span>Select Active Skin</span>
            </label>
            <select
              value={currentTheme}
              onChange={(e) => setTheme(e.target.value as BuiltinTheme)}
              className="w-full px-3 py-2 rounded bg-[var(--sfg-bg)] border border-[var(--sfg-border)] text-xs text-[var(--sfg-text)] font-bold focus:outline-none focus:border-[var(--sfg-primary)] capitalize cursor-pointer"
            >
              {BUILTIN_THEMES.map((themeKey) => (
                <option key={themeKey} value={themeKey}>
                  {THEME_PRESETS[themeKey].name} Skin
                </option>
              ))}
            </select>
          </div>

          {/* Section Manager */}
          <div className="space-y-3 border-t border-[var(--sfg-border)] pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--sfg-primary)]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--sfg-text)]">
                  Profile Sections
                </h3>
              </div>
              <span className="text-[10px] text-[var(--sfg-muted)]">
                {docState.blocks.filter((b) => b.enabled).length}/{docState.blocks.length}
              </span>
            </div>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {docState.blocks.map((block, idx) => (
                <div
                  key={block.id}
                  className={`p-2.5 rounded-lg border transition flex items-center justify-between ${
                    block.enabled
                      ? 'bg-[var(--sfg-bg)] border-[var(--sfg-border)]'
                      : 'bg-black/20 border-dashed border-white/10 opacity-40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={block.enabled}
                      onChange={() => handleToggleBlock(idx)}
                      className="w-3.5 h-3.5 rounded cursor-pointer accent-[var(--sfg-primary)]"
                    />
                    <span className="text-xs font-semibold text-[var(--sfg-text)] truncate">{block.title}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveBlock(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-white/10 text-[var(--sfg-muted)] disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveBlock(idx, 'down')}
                      disabled={idx === docState.blocks.length - 1}
                      className="p-1 rounded hover:bg-white/10 text-[var(--sfg-muted)] disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportConfig}
            className="w-full py-2 rounded bg-[var(--sfg-surface)] border border-[var(--sfg-border)] hover:border-[var(--sfg-primary)] text-xs text-[var(--sfg-text)] font-semibold transition cursor-pointer"
          >
            Export Profile JSON Config
          </button>
        </div>

        {/* Right Panel: Live GitHub Preview vs Markdown Code */}
        <div className="hud-panel p-5 rounded-xl border border-[var(--sfg-border)] bg-[var(--sfg-surface)] space-y-4 lg:col-span-2">
          {/* Tab Switcher */}
          <div className="flex items-center justify-between border-b border-[var(--sfg-border)] pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'preview'
                    ? 'bg-[var(--sfg-primary)] text-black'
                    : 'text-[var(--sfg-muted)] hover:text-[var(--sfg-text)]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Live Preview</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('code')}
                className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'code'
                    ? 'bg-[var(--sfg-primary)] text-black'
                    : 'text-[var(--sfg-muted)] hover:text-[var(--sfg-text)]'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Markdown Code</span>
              </button>
            </div>

            <span className="text-[10px] text-[var(--sfg-primary)] font-bold uppercase">
              {activeThemeDefinition.name} Skin Active
            </span>
          </div>

          {/* Tab 1: Live Rendered Markdown Preview vs Tab 2: Raw Code Output */}
          {activeTab === 'preview' ? (
            <MarkdownPreview markdown={markdown} />
          ) : (
            <div className="p-4 rounded-lg bg-black border border-[var(--sfg-border)] overflow-x-auto min-h-[480px]">
              <pre className="text-xs text-[var(--sfg-text)] whitespace-pre-wrap font-mono leading-relaxed select-all">
                {markdown}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

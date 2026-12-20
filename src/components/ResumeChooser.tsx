import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FileText, Eye, Download, X, Database, Code2 } from 'lucide-react';
import { PROFILE } from '../data/profile';

/* "Resume" button that opens a small chooser with the targeted CVs.
   The CV list lives in src/data/profile.ts (PROFILE.resumes). */
export default function ResumeChooser({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={compact
          ? 'inline-flex items-center gap-1.5 h-9 px-3 border border-[#00F0FF]/60 text-[#00F0FF] font-display text-[11px] font-semibold uppercase tracking-wider bg-[#050505]/60 backdrop-blur-sm'
          : 'inline-flex items-center gap-2 px-8 py-4 bg-[#00F0FF] text-[#050505] font-display text-sm font-semibold uppercase tracking-wider hover:bg-white transition-colors duration-300'}
        style={{ pointerEvents: 'auto' }}
      >
        <FileText size={compact ? 14 : 16} />
        Resume
      </button>

      {open && createPortal(
        <div
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Choose a resume"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-md bg-[#0A0A0A] border border-[#222] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 text-[#666] hover:text-[#00F0FF] transition-colors"
            >
              <X size={18} />
            </button>
            <p className="font-mono-custom text-[10px] tracking-[0.2em] text-[#00F0FF] uppercase">Resume</p>
            <h3 className="font-display text-xl text-white mt-1 mb-5">Choose a version</h3>

            <div className="flex flex-col gap-3">
              {PROFILE.resumes.map((r, i) => {
                const Icon = i === 0 ? Database : Code2;
                return (
                  <div
                    key={r.file}
                    className={`p-4 border ${r.primary ? 'border-[#00F0FF]/70 bg-[#00F0FF]/[0.06]' : 'border-[#222]'}`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon size={18} className={r.primary ? 'text-[#00F0FF] mt-0.5' : 'text-[#888] mt-0.5'} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display text-sm text-white">{r.label}</span>
                          {r.primary && (
                            <span className="font-mono-custom text-[9px] tracking-wider uppercase text-[#050505] bg-[#00F0FF] px-1.5 py-0.5">Main</span>
                          )}
                        </div>
                        <p className="text-xs text-[#777] mt-1">{r.roles}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <a
                        href={r.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 border border-[#333] text-white font-display text-xs uppercase tracking-wider hover:border-[#00F0FF] hover:text-[#00F0FF] transition-colors"
                      >
                        <Eye size={13} /> View
                      </a>
                      <a
                        href={r.file}
                        download
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 font-display text-xs uppercase tracking-wider transition-colors ${r.primary ? 'bg-[#00F0FF] text-[#050505] hover:bg-white' : 'bg-[#1A1A1A] text-white hover:bg-[#00F0FF] hover:text-[#050505]'}`}
                      >
                        <Download size={13} /> Download
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

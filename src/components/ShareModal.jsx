import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Download,
  Share2,
  Star,
  MessageCircle,
  Send,
  Instagram,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

function buildShareUrl(media) {
  const origin = window.location.origin;
  const type = media.type === 'movie' ? 'movie' : 'tv';
  const id = media.tmdbId || media.id;
  return `${origin}/?watch=${type}-${id}`;
}

async function exportInstagramStoryPng(media, storyTag) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep Apple TV+ dark gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1920);
  bgGrad.addColorStop(0, '#0a0d14');
  bgGrad.addColorStop(0.5, '#050507');
  bgGrad.addColorStop(1, '#000000');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle ambient blue glow behind poster
  const radial = ctx.createRadialGradient(540, 740, 80, 540, 740, 620);
  radial.addColorStop(0, 'rgba(10, 132, 255, 0.28)');
  radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, 1080, 1920);

  // Top brand pill
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px Inter, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('dz.cine', 540, 155);

  // Try loading poster image with CORS
  const loadImg = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const posterImg = media.poster ? await loadImg(media.poster) : null;

  // Draw rounded poster card
  const pw = 660;
  const ph = 990;
  const px = (1080 - pw) / 2;
  const py = 230;
  const r = 34;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(px + r, py);
  ctx.arcTo(px + pw, py, px + pw, py + ph, r);
  ctx.arcTo(px + pw, py + ph, px, py + ph, r);
  ctx.arcTo(px, py + ph, px, py, r);
  ctx.arcTo(px, py, px + pw, py, r);
  ctx.closePath();
  ctx.clip();

  if (posterImg) {
    ctx.drawImage(posterImg, px, py, pw, ph);
  } else {
    const fallbackGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
    fallbackGrad.addColorStop(0, '#1c1c20');
    fallbackGrad.addColorStop(1, '#0d0d10');
    ctx.fillStyle = fallbackGrad;
    ctx.fillRect(px, py, pw, ph);
  }
  ctx.restore();

  // Crisp hairline border around poster
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect?.(px, py, pw, ph, r);
  ctx.stroke();

  // Title (wrapped cleanly)
  ctx.fillStyle = '#f5f5f7';
  ctx.font = '700 62px Inter, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  const words = String(media.title || '').split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > 880 && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const visibleLines = lines.slice(0, 2);
  let ty = 1350;
  visibleLines.forEach((line) => {
    ctx.fillText(line, 540, ty);
    ty += 76;
  });

  // Meta line: Year • Rating • Genres
  const metaParts = [
    media.year,
    media.rating ? `★ ${media.rating}/10` : null,
    media.genres?.slice(0, 2).join(' · '),
  ].filter(Boolean);
  ctx.fillStyle = '#a1a1a6';
  ctx.font = '500 34px Inter, -apple-system, sans-serif';
  ctx.fillText(metaParts.join('   •   '), 540, ty + 24);

  // Bottom CTA pill
  const pillW = 540;
  const pillH = 92;
  const pillX = (1080 - pillW) / 2;
  const pillY = 1660;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect?.(pillX, pillY, pillW, pillH, 46);
  ctx.fill();

  ctx.fillStyle = '#000000';
  ctx.font = '700 30px Inter, -apple-system, sans-serif';
  ctx.fillText(storyTag, 540, pillY + 56);

  // Trigger download
  const link = document.createElement('a');
  const slug = String(media.title || 'dz-cine')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  link.download = `dz-cine-${slug || 'story'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export default function ShareModal() {
  const { shareMedia, closeShare, t } = usePlayer();
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!shareMedia) return;
    setCopied(false);
    setDownloaded(false);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeShare();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shareMedia, closeShare]);

  if (!shareMedia) return null;

  const shareUrl = buildShareUrl(shareMedia);
  const shareMessage = t.share.shareText(shareMedia.title, shareMedia.year || '');
  const fullShareText = `${shareMessage}\n${shareUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleDownloadStory = async () => {
    await exportInstagramStoryPng(shareMedia, t.share.storyTag);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${shareMedia.title} — dz.cine`,
          text: shareMessage,
          url: shareUrl,
        });
      } catch {
        // User cancelled
      }
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(fullShareText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareMessage)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}&url=${encodeURIComponent(shareUrl)}`;
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;

  return (
    <div className="modal-overlay" onClick={closeShare}>
      <div className="modal-sheet share-modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={closeShare}
          aria-label={t.modal.close}
        >
          <X size={19} />
        </button>

        <div className="share-modal-body">
          {/* Left: Instagram Story Visual Card Preview */}
          <div className="share-story-preview">
            <img
              src={shareMedia.backdrop || shareMedia.poster}
              alt=""
              aria-hidden="true"
              className="share-story-bg"
            />
            <div className="share-story-scrim" />

            <div className="share-story-content">
              <div className="share-story-brand">
                dz<span className="brand-dot">.</span>cine
              </div>

              <div className="share-story-poster">
                <img src={shareMedia.poster} alt={shareMedia.title} />
              </div>

              <div className="share-story-title">{shareMedia.title}</div>
              <div className="share-story-meta">
                <span>{shareMedia.year}</span>
                <span>•</span>
                <span className="share-story-rating">
                  <Star size={11} fill="currentColor" />
                  {shareMedia.rating}
                </span>
                {shareMedia.genres?.[0] && (
                  <>
                    <span>•</span>
                    <span>{shareMedia.genres[0]}</span>
                  </>
                )}
              </div>

              <div className="share-story-pill">{t.share.storyTag}</div>
            </div>
          </div>

          {/* Right: Share Actions */}
          <div className="share-actions-panel">
            <h2 className="share-heading">{t.share.title}</h2>
            <p className="share-sub">{t.share.subtitle}</p>

            {/* Primary Instagram Story Download */}
            <button
              type="button"
              className="btn-primary share-insta-btn"
              onClick={handleDownloadStory}
            >
              {downloaded ? <Check size={17} /> : <Instagram size={17} />}
              <span>{downloaded ? t.share.downloaded : t.share.downloadInsta}</span>
              {!downloaded && <Download size={15} />}
            </button>

            {/* Social Apps Grid */}
            <div className="share-social-grid">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="share-social-btn whatsapp"
              >
                <MessageCircle size={18} />
                <span>{t.share.whatsapp}</span>
              </a>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="share-social-btn telegram"
              >
                <Send size={17} />
                <span>{t.share.telegram}</span>
              </a>

              <a
                href={xUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="share-social-btn twitter"
              >
                <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>𝕏</span>
                <span>{t.share.x}</span>
              </a>

              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="share-social-btn facebook"
              >
                <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>f</span>
                <span>{t.share.facebook}</span>
              </a>
            </div>

            {/* Copy Direct Link */}
            <div className="share-link-box">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="share-link-input"
                onFocus={(e) => e.target.select()}
              />
              <button
                type="button"
                className="share-copy-btn"
                onClick={handleCopy}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? t.share.copied : t.share.copyLink}</span>
              </button>
            </div>

            {typeof navigator !== 'undefined' && navigator.share && (
              <button
                type="button"
                className="btn-secondary share-native-btn"
                onClick={handleNativeShare}
              >
                <Share2 size={16} />
                <span>{t.share.nativeShare}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

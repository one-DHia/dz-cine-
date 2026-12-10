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
  Image as ImageIcon,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

function InstagramSvg({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function buildShareUrl(media) {
  const origin = window.location.origin;
  const type = media.type === 'movie' ? 'movie' : 'tv';
  const id = media.tmdbId || media.id;
  return `${origin}/share/${type}/${id}`;
}

function toCorsSafeUrl(src) {
  if (!src) return null;
  if (src.startsWith('https://image.tmdb.org/t/p/')) {
    return `/.netlify/functions/img?url=${encodeURIComponent(src)}`;
  }
  return src;
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const proxied = toCorsSafeUrl(src);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      // Fallback to direct URL if local dev (no netlify functions)
      if (proxied !== src) {
        const direct = new Image();
        direct.crossOrigin = 'anonymous';
        direct.onload = () => resolve(direct);
        direct.onerror = () => resolve(null);
        direct.src = `${src}${src.includes('?') ? '&' : '?'}cb=1`;
      } else {
        resolve(null);
      }
    };
    img.src = proxied;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function triggerDownload(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

async function exportInstagramStoryPng(media, storyTag) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1920);
  bgGrad.addColorStop(0, '#0a0d14');
  bgGrad.addColorStop(0.5, '#050507');
  bgGrad.addColorStop(1, '#000000');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1920);

  const radial = ctx.createRadialGradient(540, 740, 80, 540, 740, 620);
  radial.addColorStop(0, 'rgba(10, 132, 255, 0.28)');
  radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, 1080, 1920);

  const [posterImg, logoImg] = await Promise.all([
    loadImage(media.poster),
    loadImage('/logo.png'),
  ]);

  // Official unmodified logo badge at top
  if (logoImg) {
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 412, 92, 64, 64, 16);
    ctx.fill();
    ctx.drawImage(logoImg, 418, 98, 52, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('dz.cine', 494, 139);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('dz.cine', 540, 142);
  }

  // Poster
  const pw = 660;
  const ph = 990;
  const px = (1080 - pw) / 2;
  const py = 220;
  ctx.save();
  drawRoundedRect(ctx, px, py, pw, ph, 34);
  ctx.clip();
  if (posterImg) {
    ctx.drawImage(posterImg, px, py, pw, ph);
  } else {
    ctx.fillStyle = '#1c1c20';
    ctx.fillRect(px, py, pw, ph);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, px, py, pw, ph, 34);
  ctx.stroke();

  // Title
  ctx.fillStyle = '#f5f5f7';
  ctx.font = '700 60px Inter, -apple-system, sans-serif';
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

  let ty = 1345;
  lines.slice(0, 2).forEach((line) => {
    ctx.fillText(line, 540, ty);
    ty += 74;
  });

  const metaParts = [
    media.year,
    media.rating ? `★ ${media.rating}/10` : null,
    media.genres?.slice(0, 2).join(' · '),
  ].filter(Boolean);
  ctx.fillStyle = '#a1a1a6';
  ctx.font = '500 34px Inter, -apple-system, sans-serif';
  ctx.fillText(metaParts.join('   •   '), 540, ty + 20);

  // Bottom CTA pill
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, 270, 1640, 540, 92, 46);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.font = '700 30px Inter, -apple-system, sans-serif';
  ctx.fillText(storyTag, 540, 1696);

  ctx.fillStyle = '#8e8e93';
  ctx.font = '500 28px Inter, -apple-system, sans-serif';
  ctx.fillText('Made by dhia.nb', 540, 1805);

  const slug = String(media.title || 'dz-cine')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  triggerDownload(canvas, `dz-cine-story-${slug || 'media'}.png`);
}

async function exportWideBannerPng(media, storyTag) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const [backdropImg, posterImg, logoImg] = await Promise.all([
    loadImage(media.backdrop || media.poster),
    loadImage(media.poster),
    loadImage('/logo.png'),
  ]);

  // Background backdrop
  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, 1200, 630);
  if (backdropImg) {
    ctx.drawImage(backdropImg, 0, 0, 1200, 630);
  }

  // Cinematic dark scrim
  const scrim = ctx.createLinearGradient(0, 0, 1200, 0);
  scrim.addColorStop(0, 'rgba(0,0,0,0.95)');
  scrim.addColorStop(0.58, 'rgba(0,0,0,0.78)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, 1200, 630);

  // Top-left official dz.cine logo
  if (logoImg) {
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 56, 48, 48, 48, 12);
    ctx.fill();
    ctx.drawImage(logoImg, 60, 52, 40, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 32px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('dz.cine', 118, 84);
  }

  // Right poster card
  const pw = 290;
  const ph = 435;
  const px = 845;
  const py = 98;
  ctx.save();
  drawRoundedRect(ctx, px, py, pw, ph, 20);
  ctx.clip();
  if (posterImg) {
    ctx.drawImage(posterImg, px, py, pw, ph);
  } else {
    ctx.fillStyle = '#1c1c20';
    ctx.fillRect(px, py, pw, ph);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, px, py, pw, ph, 20);
  ctx.stroke();

  // Left title & metadata
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px Inter, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  const words = String(media.title || '').split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > 720 && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  let ty = 240;
  lines.slice(0, 2).forEach((line) => {
    ctx.fillText(line, 56, ty);
    ty += 66;
  });

  const metaParts = [
    media.year,
    media.rating ? `★ ${media.rating}/10` : null,
    media.genres?.slice(0, 2).join(' · '),
  ].filter(Boolean);
  ctx.fillStyle = '#a1a1a6';
  ctx.font = '500 24px Inter, -apple-system, sans-serif';
  ctx.fillText(metaParts.join('  •  '), 56, ty + 16);

  // Bottom-left white pill CTA
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, 56, 476, 340, 62, 31);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.font = '700 20px Inter, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(storyTag, 226, 514);

  ctx.fillStyle = '#8e8e93';
  ctx.font = '500 20px Inter, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Made by dhia.nb', 56, 582);

  const slug = String(media.title || 'dz-cine')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  triggerDownload(canvas, `dz-cine-banner-${slug || 'media'}.png`);
}

export default function ShareModal() {
  const { shareMedia, closeShare, t } = usePlayer();
  const [copied, setCopied] = useState(false);
  const [downloadedType, setDownloadedType] = useState(null);

  useEffect(() => {
    if (!shareMedia) return;
    setCopied(false);
    setDownloadedType(null);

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
    setDownloadedType('story');
    setTimeout(() => setDownloadedType(null), 2500);
  };

  const handleDownloadBanner = async () => {
    await exportWideBannerPng(shareMedia, t.share.storyTag);
    setDownloadedType('banner');
    setTimeout(() => setDownloadedType(null), 2500);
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
          {/* Left: Story Preview with Official Unmodified Logo */}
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
                <span className="share-story-logo-box">
                  <img src="/logo.png" alt="dz.cine" />
                </span>
                <span>
                  dz<span className="brand-dot">.</span>cine
                </span>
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

            {/* Download Instagram 9:16 Story */}
            <button
              type="button"
              className="btn-primary share-insta-btn"
              onClick={handleDownloadStory}
            >
              {downloadedType === 'story' ? <Check size={17} /> : <InstagramSvg size={17} />}
              <span>
                {downloadedType === 'story' ? t.share.downloaded : t.share.downloadInsta}
              </span>
              {downloadedType !== 'story' && <Download size={15} />}
            </button>

            {/* Download 16:9 Telegram / Post Banner */}
            <button
              type="button"
              className="btn-secondary share-banner-btn"
              onClick={handleDownloadBanner}
            >
              {downloadedType === 'banner' ? <Check size={16} /> : <ImageIcon size={16} />}
              <span>
                {downloadedType === 'banner' ? t.share.downloaded : t.share.downloadBanner}
              </span>
              {downloadedType !== 'banner' && <Download size={15} />}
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

            {/* Copy Direct Rich-Preview Link */}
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

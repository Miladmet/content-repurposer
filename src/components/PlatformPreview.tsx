import React, { useState } from 'react';
import type { ContentPiece } from '../types';
import { 
  Play, Mail, 
  ChevronLeft, ChevronRight, Heart, MessageCircle, 
  Share2, Bookmark, Send, MoreHorizontal, Globe 
} from 'lucide-react';

const TwitterIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedinIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const InstagramIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

interface PlatformPreviewProps {
  piece: ContentPiece;
}

export const PlatformPreview: React.FC<PlatformPreviewProps> = ({ piece }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  // Helper: parse Twitter thread
  const parseTwitterThread = (text: string): string[] => {
    // Split by tweets, usually separated by double line break or numbered lines
    // We clean up empty items
    const parts = text.split(/\n\n+/);
    return parts.map(p => p.trim()).filter(p => p.length > 0);
  };

  // Helper: parse LinkedIn or Instagram Carousel Slides
  interface CarouselSlide {
    title: string;
    bullets: string[];
    designNote?: string;
  }

  const parseCarouselSlides = (text: string): CarouselSlide[] => {
    const slides: CarouselSlide[] = [];
    // We match SLIDE [N] or SLIDE N
    const slideBlocks = text.split(/SLIDE\s+\d+:?/i);
    
    slideBlocks.forEach(block => {
      const trimmed = block.trim();
      if (!trimmed) return;

      const lines = trimmed.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      const title = lines[0] || "Untitled Slide";
      const bullets: string[] = [];
      let designNote = "";

      lines.slice(1).forEach(line => {
        if (line.toLowerCase().startsWith('[design note') || line.startsWith('[') && line.endsWith(']')) {
          designNote = line.replace(/[\[\]]/g, '');
        } else {
          // Remove bullet points symbols
          const cleanLine = line.replace(/^[-*•\d\.\)]\s*/, '');
          bullets.push(cleanLine);
        }
      });

      slides.push({ title, bullets, designNote });
    });

    return slides;
  };

  const renderTwitterPreview = () => {
    const tweets = piece.format_type === 'thread' 
      ? parseTwitterThread(piece.content) 
      : [piece.content];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '500px', margin: '0 auto' }}>
        {tweets.map((tweet, index) => (
          <div key={index} className="glass-panel" style={{
            padding: '16px 20px',
            position: 'relative',
            borderLeft: piece.format_type === 'thread' && index < tweets.length - 1 ? '2px solid rgba(255,255,255,0.1)' : '1px solid var(--border-glass)',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.02)'
          }}>
            {/* Thread Connector Line */}
            {piece.format_type === 'thread' && index < tweets.length - 1 && (
              <div style={{
                position: 'absolute',
                left: '32px',
                top: '56px',
                bottom: '-28px',
                width: '2px',
                backgroundColor: 'rgba(255,255,255,0.12)',
                zIndex: 1
              }} />
            )}

            <div style={{ display: 'flex', gap: '12px', zIndex: 2, position: 'relative' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#1DA1F2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <TwitterIcon size={18} color="white" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'white' }}>Repurpose Engine</span>
                  <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>@repurpose_ai • Just now</span>
                </div>
                <p style={{
                  fontSize: '0.92rem',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap',
                  color: 'var(--text-primary)',
                  marginBottom: '12px'
                }}>
                  {tweet}
                </p>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  maxWidth: '350px',
                  color: 'var(--text-dim)',
                  fontSize: '0.8rem'
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                    <MessageCircle size={14} /> 12
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                    <Share2 size={14} /> 48
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', color: '#E1306C' }}>
                    <Heart size={14} fill="#E1306C" style={{ opacity: 0.8 }} /> 182
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                    <Bookmark size={14} />
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderLinkedInPreview = () => {
    const isCarousel = piece.format_type === 'carousel';
    const slides = isCarousel ? parseCarouselSlides(piece.content) : [];

    return (
      <div className="glass-panel" style={{ padding: '20px', maxWidth: '560px', margin: '0 auto', background: 'rgba(10, 8, 20, 0.4)' }}>
        {/* Profile Info */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              backgroundColor: '#0A66C2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
               <LinkedinIcon size={20} color="white" />
            </div>
            <div>
              <h4 style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600 }}>Creator Accelerator</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI Content Builder • 1st</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                Just now • <Globe size={10} />
              </p>
            </div>
          </div>
          <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <MoreHorizontal size={18} />
          </button>
        </div>

        {/* Text Body */}
        {!isCarousel ? (
          <div>
            <p style={{
              fontSize: '0.92rem',
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap',
              color: 'var(--text-primary)',
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: isExpanded ? 'unset' : 4,
              WebkitBoxOrient: 'vertical',
              marginBottom: '10px'
            }}>
              {piece.content}
            </p>
            {!isExpanded && (
              <button 
                onClick={() => setIsExpanded(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0A66C2',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginBottom: '12px',
                  display: 'block'
                }}
              >
                ...see more
              </button>
            )}
          </div>
        ) : (
          <div style={{ marginBottom: '14px' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '10px' }}>
              LinkedIn Carousel Document Preview:
            </p>
            {slides.length > 0 ? (
              <div style={{ position: 'relative' }}>
                {/* Slide Card */}
                <div style={{
                  background: 'linear-gradient(145deg, #1e1b4b, #311042)',
                  borderRadius: '12px',
                  aspectRatio: '4 / 3',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                  transition: 'all 0.3s ease'
                }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-pink)', fontWeight: 700, textTransform: 'uppercase' }}>
                      Slide {activeSlide + 1} of {slides.length}
                    </span>
                    <h3 style={{ fontSize: '1.25rem', marginTop: '12px', lineHeight: 1.4, color: 'white' }}>
                      {slides[activeSlide]?.title}
                    </h3>
                    <ul style={{ marginTop: '16px', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {slides[activeSlide]?.bullets.map((bullet, bIdx) => (
                        <li key={bIdx} style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.4 }}>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {slides[activeSlide]?.designNote && (
                    <div style={{
                      fontSize: '0.75rem',
                      background: 'rgba(255,255,255,0.06)',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      color: 'rgba(255,255,255,0.6)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      fontStyle: 'italic'
                    }}>
                      💡 Visual: {slides[activeSlide].designNote}
                    </div>
                  )}
                </div>

                {/* Left/Right Controls */}
                <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
                  <button 
                    disabled={activeSlide === 0}
                    onClick={() => setActiveSlide(prev => Math.max(0, prev - 1))}
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem', opacity: activeSlide === 0 ? 0.4 : 1 }}
                  >
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <div className="carousel-dots" style={{ marginTop: '12px' }}>
                    {slides.map((_, sIdx) => (
                      <div 
                        key={sIdx} 
                        className={`dot ${sIdx === activeSlide ? 'active' : ''}`}
                        onClick={() => setActiveSlide(sIdx)}
                        style={{ cursor: 'pointer' }}
                      />
                    ))}
                  </div>
                  <button 
                    disabled={activeSlide === slides.length - 1}
                    onClick={() => setActiveSlide(prev => Math.min(slides.length - 1, prev + 1))}
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem', opacity: activeSlide === slides.length - 1 ? 0.4 : 1 }}
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <pre style={{
                background: 'rgba(0,0,0,0.2)',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                whiteSpace: 'pre-wrap',
                fontFamily: 'monospace'
              }}>
                {piece.content}
              </pre>
            )}
          </div>
        )}

        {/* Action Panel */}
        <div style={{
          display: 'flex',
          borderTop: '1px solid var(--border-glass)',
          paddingTop: '12px',
          justifyContent: 'space-between',
          color: 'var(--text-muted)',
          fontSize: '0.85rem'
        }}>
          <button style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
            <Heart size={16} /> Like
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
            <MessageCircle size={16} /> Comment
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
            <Share2 size={16} /> Repost
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
            <Send size={16} /> Send
          </button>
        </div>
      </div>
    );
  };

  const renderTikTokPreview = () => {
    // TikTok displays a script with visually highlighted brackets e.g. [VISUAL: ...]
    // Let's format this beautifully
    const formatScript = (text: string) => {
      const parts = text.split(/(\[[A-Z\s]+:[^\]]+\])/g);
      return parts.map((part, i) => {
        if (part.startsWith('[') && part.endsWith(']')) {
          let badgeColor = 'rgba(139, 92, 246, 0.15)';
          let textColor = 'var(--accent-purple)';
          
          if (part.toUpperCase().includes('VISUAL')) {
            badgeColor = 'rgba(217, 70, 239, 0.15)';
            textColor = 'var(--accent-pink)';
          } else if (part.toUpperCase().includes('HOOK')) {
            badgeColor = 'rgba(6, 182, 212, 0.15)';
            textColor = 'var(--accent-cyan)';
          }
          
          return (
            <div key={i} style={{
              background: badgeColor,
              color: textColor,
              padding: '6px 12px',
              borderRadius: '8px',
              fontSize: '0.78rem',
              fontWeight: 600,
              margin: '8px 0',
              borderLeft: `3px solid ${textColor}`,
              fontFamily: 'var(--font-display)'
            }}>
              🎥 {part.replace(/[\[\]]/g, '')}
            </div>
          );
        }
        return <p key={i} style={{ margin: '8px 0', fontSize: '0.9rem', lineHeight: 1.5 }}>{part}</p>;
      });
    };

    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px', maxWidth: '780px', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center' }}>
          
          {/* Phone Screen Mockup */}
          <div className="phone-mockup">
            <div className="phone-screen tiktok-post" style={{
              backgroundImage: 'linear-gradient(to bottom, #111827, #030712)'
            }}>
              <div className="tiktok-overlay" />
              <div className="tiktok-content">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#FE2C55', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                    <Play size={14} color="white" fill="white" />
                  </div>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>@repurpose.ai</span>
                    <span style={{ fontSize: '0.75rem', opacity: 0.6, marginLeft: '6px' }}>• 2h ago</span>
                  </div>
                </div>
                
                <p style={{ fontSize: '0.8rem', lineHeight: 1.4, marginBottom: '8px' }}>
                  {piece.hook} #viral #repurpose #growth
                </p>
                <div style={{ fontSize: '0.72rem', opacity: 0.5, display: 'flex', gap: '6px', marginBottom: '10px' }}>
                  <span>🎵 original sound - Repurpose AI</span>
                </div>
                
                {/* Simulated engagement panel */}
                <div style={{
                  position: 'absolute',
                  right: '0px',
                  bottom: '80px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '16px'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Heart size={16} fill="red" color="red" />
                    </span>
                    <span style={{ fontSize: '0.65rem', marginTop: '2px' }}>14.2K</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MessageCircle size={16} fill="white" color="white" />
                    </span>
                    <span style={{ fontSize: '0.65rem', marginTop: '2px' }}>348</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Bookmark size={16} fill="gold" color="gold" />
                    </span>
                    <span style={{ fontSize: '0.65rem', marginTop: '2px' }}>982</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Script Details Card */}
          <div className="glass-panel" style={{ flex: '1 1 320px', padding: '20px', minWidth: '280px' }}>
            <h4 style={{ fontSize: '1rem', color: 'white', marginBottom: '12px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px' }}>
              Production Script Cues
            </h4>
            <div style={{ maxHeight: '340px', overflowY: 'auto', paddingRight: '4px' }}>
              {formatScript(piece.content)}
            </div>
            <div style={{ marginTop: '16px', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <strong>Tip:</strong> Deliver the lines with rapid pace, high energy, and swap visual slides every 2-3 seconds to hold short attention spans.
              </p>
            </div>
          </div>

        </div>
      </div>
    );
  };

  const renderInstagramPreview = () => {
    return (
      <div className="glass-panel" style={{ maxWidth: '440px', margin: '0 auto', overflow: 'hidden', padding: 0 }}>
        {/* Instagram Post Top */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', padding: '2px' }}>
              <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: '#09090b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <InstagramIcon size={14} color="white" />
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>creator.hub</span>
          </div>
          <MoreHorizontal size={16} style={{ color: 'var(--text-muted)' }} />
        </div>

        {/* Post Media Mockup */}
        <div style={{
          background: 'linear-gradient(135deg, #2e0854, #120224)',
          aspectRatio: '1 / 1',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '30px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          textAlign: 'center',
          position: 'relative'
        }}>
          <h3 style={{ fontSize: '1.2rem', color: 'white', fontFamily: 'var(--font-display)', marginBottom: '14px', textShadow: '0 4px 10px rgba(0,0,0,0.5)' }}>
            {piece.hook}
          </h3>
          <div style={{
            fontSize: '0.8rem',
            color: 'rgba(255,255,255,0.7)',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '8px 12px',
            borderRadius: '6px',
            background: 'rgba(255,255,255,0.02)'
          }}>
            📸 Swipe for carousel details
          </div>
          <div style={{ position: 'absolute', bottom: '12px', right: '12px', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>
            1/5
          </div>
        </div>

        {/* Action Panel */}
        <div style={{ padding: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', gap: '14px', color: 'white' }}>
              <Heart size={18} style={{ cursor: 'pointer' }} />
              <MessageCircle size={18} style={{ cursor: 'pointer' }} />
              <Send size={18} style={{ cursor: 'pointer' }} />
            </div>
            <Bookmark size={18} style={{ color: 'white', cursor: 'pointer' }} />
          </div>

          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white', marginBottom: '6px' }}>
            412 likes
          </div>

          {/* Caption text */}
          <div style={{ fontSize: '0.85rem', lineHeight: 1.45, color: 'var(--text-primary)' }}>
            <strong>creator.hub</strong> {piece.content.slice(0, 160)}...
            <span style={{ color: 'var(--text-dim)', cursor: 'pointer', marginLeft: '6px' }}>more</span>
          </div>
        </div>
      </div>
    );
  };

  const renderNewsletterPreview = () => {
    return (
      <div className="glass-panel" style={{ maxWidth: '640px', margin: '0 auto', border: '1px solid rgba(255,255,255,0.12)', overflow: 'hidden' }}>
        {/* Email Header */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.25)',
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-glass)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          fontSize: '0.8rem',
          color: 'var(--text-muted)'
        }}>
          <div>
            <strong style={{ color: 'white' }}>From:</strong> Newsletter Engine &lt;newsletter@repurpose-system.co&gt;
          </div>
          <div>
            <strong style={{ color: 'white' }}>To:</strong> subscriber@domain.com
          </div>
          <div style={{
            marginTop: '4px',
            color: 'white',
            fontSize: '0.9rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Mail size={16} className="text-gradient-purple" />
            Subject: {piece.content.split('\n')[0]?.replace(/^Subject:\s*/i, '') || "New Article Repurposed"}
          </div>
        </div>

        {/* Email Body */}
        <div style={{
          padding: '24px 30px',
          backgroundColor: '#050308',
          maxHeight: '400px',
          overflowY: 'auto',
          color: '#e4e4e7',
          lineHeight: 1.6,
          fontSize: '0.92rem'
        }}>
          <div style={{ whiteSpace: 'pre-wrap' }}>
            {piece.content.replace(/^Subject:[^\n]*\n+/i, '')}
          </div>
        </div>
      </div>
    );
  };

  // Dispatch based on platform
  const renderPreview = () => {
    switch (piece.platform) {
      case 'twitter':
        return renderTwitterPreview();
      case 'linkedin':
        return renderLinkedInPreview();
      case 'tiktok':
      case 'youtube_shorts':
        return renderTikTokPreview();
      case 'instagram':
        return renderInstagramPreview();
      case 'newsletter':
        return renderNewsletterPreview();
      default:
        return (
          <div className="glass-panel" style={{ padding: '20px', whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>
            {piece.content}
          </div>
        );
    }
  };

  return (
    <div style={{ marginTop: '16px' }}>
      {renderPreview()}
    </div>
  );
};

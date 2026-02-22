import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import postService from '../../services/postService';
import { useToast } from '../../context/ToastContext';
import { Sparkles, RotateCcw, Save, Send, Brain } from 'lucide-react';
import './GeneratePage.css';

const THINKING_MESSAGES = [
  'Analyzing your topic...',
  'Researching key insights...',
  'Structuring the outline...',
  'Crafting the introduction...',
  'Writing body paragraphs...',
  'Adding supporting evidence...',
  'Polishing the narrative...',
  'Formatting content...',
  'Finding credible sources...',
  'Generating final draft...',
];

export default function GeneratePage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('professional');
  const [audience, setAudience] = useState('general');
  const [wordCount, setWordCount] = useState(800);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPost, setGeneratedPost] = useState(null);

  // Thinking animation state
  const [thinkingMsgIndex, setThinkingMsgIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  // Typewriter state
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedTitle, setRevealedTitle] = useState('');
  const [revealedExcerpt, setRevealedExcerpt] = useState('');
  const [revealedContent, setRevealedContent] = useState('');
  const [revealPhase, setRevealPhase] = useState('idle'); // idle | title | excerpt | content | done
  const pendingPostRef = useRef(null);
  const revealTimerRef = useRef(null);

  // Cycle through thinking messages
  useEffect(() => {
    if (!isGenerating) return;
    const interval = setInterval(() => {
      setThinkingMsgIndex((prev) => (prev + 1) % THINKING_MESSAGES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Elapsed timer
  useEffect(() => {
    if (!isGenerating) {
      setElapsed(0);
      return;
    }
    const interval = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Typewriter reveal engine
  const startReveal = useCallback((post) => {
    pendingPostRef.current = post;
    setIsRevealing(true);
    setRevealedTitle('');
    setRevealedExcerpt('');
    setRevealedContent('');
    setRevealPhase('title');
  }, []);

  useEffect(() => {
    if (!isRevealing || !pendingPostRef.current) return;

    const post = pendingPostRef.current;
    let charIndex = 0;
    let currentPhase = revealPhase;

    const getTarget = () => {
      if (currentPhase === 'title') return post.title || '';
      if (currentPhase === 'excerpt') return post.excerpt || '';
      if (currentPhase === 'content') return post.content || '';
      return '';
    };

    const getSetter = () => {
      if (currentPhase === 'title') return setRevealedTitle;
      if (currentPhase === 'excerpt') return setRevealedExcerpt;
      if (currentPhase === 'content') return setRevealedContent;
      return () => {};
    };

    const advancePhase = () => {
      charIndex = 0;
      if (currentPhase === 'title') {
        currentPhase = 'excerpt';
        setRevealPhase('excerpt');
      } else if (currentPhase === 'excerpt') {
        currentPhase = 'content';
        setRevealPhase('content');
      } else {
        currentPhase = 'done';
        setRevealPhase('done');
        setIsRevealing(false);
        setGeneratedPost(post);
        return;
      }
    };

    // Speed: title = slow (25ms), excerpt = medium (15ms), content = fast (2ms)
    const getSpeed = () => {
      if (currentPhase === 'title') return 25;
      if (currentPhase === 'excerpt') return 15;
      return 2;
    };

    const tick = () => {
      const target = getTarget();
      if (!target || charIndex >= target.length) {
        advancePhase();
        if (currentPhase !== 'done') {
          revealTimerRef.current = setTimeout(tick, 200); // pause between phases
        }
        return;
      }

      // For HTML content, reveal tag-by-tag to avoid broken HTML
      if (currentPhase === 'content' && target[charIndex] === '<') {
        const closeIdx = target.indexOf('>', charIndex);
        if (closeIdx !== -1) {
          charIndex = closeIdx + 1;
          getSetter()(target.substring(0, charIndex));
          revealTimerRef.current = setTimeout(tick, 1);
          return;
        }
      }

      // Reveal multiple chars at once for content (faster)
      const chunkSize = currentPhase === 'content' ? 5 : 1;
      charIndex = Math.min(charIndex + chunkSize, target.length);
      getSetter()(target.substring(0, charIndex));

      revealTimerRef.current = setTimeout(tick, getSpeed());
    };

    revealTimerRef.current = setTimeout(tick, 300);

    return () => {
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    };
  }, [isRevealing, revealPhase]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsGenerating(true);
    setGeneratedPost(null);
    setIsRevealing(false);
    setRevealPhase('idle');
    setThinkingMsgIndex(0);

    try {
      const res = await postService.generate({
        topic: topic.trim(),
        tone,
        audience,
        word_count: wordCount,
      });
      setIsGenerating(false);
      toast.success('Blog post generated successfully!');
      startReveal(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed. Please try again.');
      setIsGenerating(false);
    }
  };

  const skipReveal = () => {
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    const post = pendingPostRef.current;
    if (post) {
      setRevealedTitle(post.title || '');
      setRevealedExcerpt(post.excerpt || '');
      setRevealedContent(post.content || '');
      setRevealPhase('done');
      setIsRevealing(false);
      setGeneratedPost(post);
    }
  };

  const handlePublish = async () => {
    if (!generatedPost) return;
    try {
      await postService.publish(generatedPost.id);
      toast.success('Post published!');
      navigate('/admin/posts');
    } catch {
      toast.error('Failed to publish.');
    }
  };

  const handleEdit = () => {
    if (generatedPost) {
      navigate(`/admin/posts/${generatedPost.id}/edit`);
    }
  };

  const handleRegenerate = () => {
    setGeneratedPost(null);
    handleGenerate({ preventDefault: () => {} });
  };

  const formatElapsed = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const showPreview = isRevealing || generatedPost;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Generate Post</h1>
          <p className="page-subtitle">Create AI-powered blog content from a simple prompt</p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="generate-form card">
        <div className="form-group">
          <label className="form-label" htmlFor="topic">Topic / Keywords</label>
          <textarea
            id="topic"
            className="form-textarea"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. The future of remote work, benefits of meditation for developers, how AI is changing healthcare..."
            rows={3}
            required
          />
        </div>

        <div className="generate-options">
          <div className="form-group">
            <label className="form-label" htmlFor="tone">Tone</label>
            <select
              id="tone"
              className="form-select"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
            >
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="technical">Technical</option>
              <option value="storytelling">Storytelling</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="audience">Target Audience</label>
            <select
              id="audience"
              className="form-select"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value="general">General</option>
              <option value="developers">Developers</option>
              <option value="business">Business</option>
              <option value="beginners">Beginners</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="wordCount">
              Word Count: {wordCount}
            </label>
            <input
              id="wordCount"
              type="range"
              min="300"
              max="2000"
              step="100"
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              className="form-range"
            />
            <div className="range-labels">
              <span>Short (300)</span>
              <span>Long (2000)</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg generate-btn"
          disabled={isGenerating || !topic.trim()}
        >
          {isGenerating ? (
            <>
              <div className="spinner" style={{ width: 18, height: 18 }} />
              AI is writing...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate Draft
            </>
          )}
        </button>
      </form>

      {/* ── Thinking Animation ── */}
      {isGenerating && (
        <div className="thinking-container fade-in">
          <div className="thinking-card">
            <div className="thinking-header">
              <div className="thinking-icon-wrapper">
                <Brain size={24} className="thinking-brain" />
                <div className="thinking-rings">
                  <div className="thinking-ring ring-1" />
                  <div className="thinking-ring ring-2" />
                  <div className="thinking-ring ring-3" />
                </div>
              </div>
              <div className="thinking-info">
                <div className="thinking-label">AI is thinking</div>
                <div className="thinking-timer">{formatElapsed(elapsed)}</div>
              </div>
            </div>

            <div className="thinking-status">
              <div className="thinking-message" key={thinkingMsgIndex}>
                {THINKING_MESSAGES[thinkingMsgIndex]}
              </div>
              <div className="thinking-dots">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>

            <div className="thinking-progress">
              <div className="thinking-progress-bar" />
            </div>
          </div>
        </div>
      )}

      {/* ── Typewriter Preview ── */}
      {showPreview && !isGenerating && (
        <div className="preview-section fade-in">
          <div className="preview-header">
            <h2 className="section-title">
              {revealPhase === 'done' ? 'Generated Preview' : 'Writing...'}
            </h2>
            <div className="preview-actions">
              {isRevealing && (
                <button onClick={skipReveal} className="btn btn-ghost">
                  Skip Animation
                </button>
              )}
              {revealPhase === 'done' && (
                <>
                  <button onClick={handleRegenerate} className="btn btn-secondary">
                    <RotateCcw size={16} /> Regenerate
                  </button>
                  <button onClick={handleEdit} className="btn btn-secondary">
                    <Save size={16} /> Edit
                  </button>
                  <button onClick={handlePublish} className="btn btn-success">
                    <Send size={16} /> Publish
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="preview-card card">
            <h2 className="preview-title">
              {revealedTitle}
              {(revealPhase === 'title') && <span className="typing-cursor" />}
            </h2>

            {(revealedExcerpt || revealPhase === 'excerpt') && (
              <p className="preview-excerpt">
                {revealedExcerpt}
                {revealPhase === 'excerpt' && <span className="typing-cursor" />}
              </p>
            )}

            {(revealedContent || revealPhase === 'content') && (
              <div className="blog-content-reveal">
                <div
                  className="blog-content"
                  dangerouslySetInnerHTML={{ __html: revealedContent }}
                />
                {revealPhase === 'content' && <span className="typing-cursor cursor-block" />}
              </div>
            )}

            {revealPhase === 'done' && generatedPost?.sources?.length > 0 && (
              <div className="preview-sources fade-in">
                <h3>Sources & References</h3>
                <ul>
                  {generatedPost.sources.map((source, idx) => (
                    <li key={idx}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer">
                        {source.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {revealPhase === 'done' && generatedPost?.tags?.length > 0 && (
              <div className="preview-tags fade-in">
                {generatedPost.tags.map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

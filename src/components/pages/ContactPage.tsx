import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SiteRoute } from '../../game/seo';

interface ContactPageProps {
  onNavigate: (route: SiteRoute) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('feedback');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please include at least a short sentence in your message.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <header className="pb-8 border-b border-[#d4af37]/25">
        <p className="text-xs sm:text-sm text-[#e6c968] mb-2">Support &amp; feedback</p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#fdf8ef] [text-wrap:balance]">
          Contact Us
        </h1>
        <p className="text-base text-[#d4c9b2] leading-relaxed mt-3">
          Spotted a rules question, scoring edge case, or feature idea? Send a note below. You can also check our{' '}
          <a
            href="#faq"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('faq');
            }}
            className="text-[#e6c968] hover:underline underline-offset-4"
          >
            FAQ page
          </a>{' '}
          for immediate answers.
        </p>
      </header>

      {submitted ? (
        <div className="mt-10 rounded-2xl bg-[#0e2d21]/90 border border-[#d4af37]/35 p-8 text-center">
          <CheckCircle2 className="w-10 h-10 text-[#e6c968] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-semibold text-[#fdf8ef]">
            Message Recorded
          </h2>
          <p className="text-sm text-[#d4c9b2] mt-2 max-w-md mx-auto leading-relaxed">
            Thanks, {name}. Your {topic} note has been validated and logged in this browser preview. When deploying publicly, connect this form to your preferred email endpoint or support inbox.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName('');
              setEmail('');
              setMessage('');
            }}
            className="mt-6 px-5 py-2 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors"
          >
            Send Another Note
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact-name" className="block text-sm text-[#e8e0cf] mb-1.5">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 rounded-lg bg-black/25 border border-white/15 text-sm text-[#fdf8ef] placeholder:text-[#a89d86] focus:outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-sm text-[#e8e0cf] mb-1.5">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-black/25 border border-white/15 text-sm text-[#fdf8ef] placeholder:text-[#a89d86] focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-sm text-[#e8e0cf] mb-1.5">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d281d] border border-white/15 text-sm text-[#fdf8ef] focus:outline-none focus:border-[#d4af37]"
            >
              <option value="feedback">General Feedback</option>
              <option value="rules">Rules or Scoring Question</option>
              <option value="bug">Report a Bug</option>
              <option value="suggestion">Feature Suggestion</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-sm text-[#e8e0cf] mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can improve Cribbage Parlor…"
              className="w-full px-3.5 py-2.5 rounded-lg bg-black/25 border border-white/15 text-sm text-[#fdf8ef] placeholder:text-[#a89d86] focus:outline-none focus:border-[#d4af37] resize-y"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="px-7 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors"
            >
              Submit Message
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

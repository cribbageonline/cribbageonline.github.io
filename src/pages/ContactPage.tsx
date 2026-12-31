import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

type Topic = 'General Feedback' | 'Bug Report' | 'Rules Question' | 'Feature Suggestion';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<Topic>('General Feedback');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please include a short message (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      setSubmitted(true);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setTopic('General Feedback');
    setMessage('');
    setErrors({});
    setSubmitted(false);
  };

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-4">
        <div className="text-xs font-medium text-[#e6c968]">
          Contact &amp; Feedback
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6]">
          Write to the Parlor
        </h1>
        <p className="text-base text-[#c8c1b1] leading-relaxed">
          Have a rules question, noticed a rare pegging edge case, or want to
          suggest a refinement? Send a note below.
        </p>
      </header>

      {submitted ? (
        <div className="rounded-2xl walnut-panel p-8 space-y-4">
          <div className="flex items-center gap-3 text-[#e6c968]">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <h2 className="font-display text-2xl font-semibold text-[#f6f1e6]">
              Thank you, {name.trim()}
            </h2>
          </div>
          <p className="text-sm text-[#c8c1b1] leading-relaxed">
            Your <strong className="text-[#f6f1e6]">{topic}</strong> note has
            been validated and recorded for review in this session. Because
            Cribbage Parlor runs privately in your browser with no external
            tracking backend, no personal data leaves your device.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="px-5 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
          >
            Send Another Note
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl walnut-panel p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#f6f1e6]">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
                }}
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#082418] border border-[#d4af37]/30 text-sm text-[#f6f1e6] placeholder:text-[#c8c1b1]/50 focus:outline-none focus:border-[#e6c968]"
              />
              {errors.name && (
                <p className="text-xs text-[#fca5a5]">{errors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#f6f1e6]">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((er) => ({ ...er, email: undefined }));
                }}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#082418] border border-[#d4af37]/30 text-sm text-[#f6f1e6] placeholder:text-[#c8c1b1]/50 focus:outline-none focus:border-[#e6c968]"
              />
              {errors.email && (
                <p className="text-xs text-[#fca5a5]">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-topic" className="block text-xs font-medium text-[#f6f1e6]">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value as Topic)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#082418] border border-[#d4af37]/30 text-sm text-[#f6f1e6] focus:outline-none focus:border-[#e6c968]"
            >
              <option value="General Feedback">General Feedback</option>
              <option value="Bug Report">Bug Report</option>
              <option value="Rules Question">Rules Question</option>
              <option value="Feature Suggestion">Feature Suggestion</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs font-medium text-[#f6f1e6]">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) setErrors((er) => ({ ...er, message: undefined }));
              }}
              placeholder="Share details of your hand, rule question, or feedback…"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#082418] border border-[#d4af37]/30 text-sm text-[#f6f1e6] placeholder:text-[#c8c1b1]/50 focus:outline-none focus:border-[#e6c968] resize-y"
            />
            {errors.message && (
              <p className="text-xs text-[#fca5a5]">{errors.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="px-7 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
          >
            Submit Message
          </button>
        </form>
      )}
    </article>
  );
};

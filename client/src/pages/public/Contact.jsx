import { useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send, User } from 'lucide-react';
import api from '../../api/axios.js';
import useAuth from '../../hooks/useAuth.js';
import { getApiError } from '../../utils/apiError.js';
import { inputClass, labelClass } from '../../utils/ui.js';

const OWNER = {
  name: 'Sagar Parida',
  phoneDisplay: '+91 8849473536',
  phonePlain: '8849473536',
  phoneHref: 'tel:+918849473536',
  whatsappHref: 'https://wa.me/918849473536',
  email: 'paridasagar412@gmail.com',
  hours: 'Mon – Sun · 09:00 AM – 06:00 PM',
};

const TOPICS = [
  'Vehicle Inquiry',
  'Garage Service',
  'Booking Support',
  'Order Support',
  'Other',
];

export default function Contact() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    topic: 'Vehicle Inquiry',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      toast.error('Please enter your name, mobile number, and message');
      return;
    }

    setSending(true);
    try {
      const res = await api.post('/contact', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        topic: form.topic,
        message: form.message.trim(),
      });
      toast.success(res.data?.message || 'Message sent!');
      setForm((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-700 dark:bg-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Contact Us</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
          Have questions about a vehicle in our showroom or want to discuss a garage service? Reach
          out directly to the owner or send us a message below.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Owner & Direct Contact
            </h2>

            <div className="mt-5 space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <User className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Owner Name
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {OWNER.name}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Mobile Number
                  </div>
                  <a
                    href={OWNER.phoneHref}
                    className="text-sm font-semibold text-slate-900 transition-colors hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                  >
                    {OWNER.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Email
                  </div>
                  <a
                    href={`mailto:${OWNER.email}`}
                    className="break-all text-sm font-semibold text-slate-900 transition-colors hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                  >
                    {OWNER.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Garage Hours
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {OWNER.hours}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <a
                href={OWNER.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                <Phone className="h-4 w-4" />
                Call Now
              </a>
              <a
                href={OWNER.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <MapPin className="h-4 w-4 text-blue-500" />
              Visit Our Garage
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
              <iframe
                title="RonakAutoMobile Location"
                src="https://maps.google.com/maps?q=Surat,Gujarat&t=&z=13&ie=UTF8&iwloc=&output=embed"
                className="h-48 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Send a message</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Fill out the form below or call {OWNER.name} directly at {OWNER.phonePlain}.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Enter your name"
                  className={inputClass}
                  value={form.name}
                  onChange={handleChange('name')}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="contact-phone">Mobile Number</label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  placeholder="Your phone number"
                  className={inputClass}
                  value={form.phone}
                  onChange={handleChange('phone')}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="contact-email">Email (optional)</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="you@example.com"
                  className={inputClass}
                  value={form.email}
                  onChange={handleChange('email')}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="contact-topic">Topic</label>
                <select
                  id="contact-topic"
                  className={inputClass}
                  value={form.topic}
                  onChange={handleChange('topic')}
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                rows={5}
                required
                minLength={5}
                placeholder="Write your vehicle or service question..."
                className={inputClass}
                value={form.message}
                onChange={handleChange('message')}
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {sending ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}


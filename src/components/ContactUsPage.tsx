import React, { useState, useMemo } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import { getLocationsForCountry } from '../data/locations';
import { BackButton } from './BackButton';

export const ContactUsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSpam, setIsSpam] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    website: '', // honeypot
    country: '',
    state: '',
    district: '',
    city: '',
    subject: '',
    message: ''
  });

  const availableStates = useMemo(() => {
    if (!formData.country) return [];
    return getLocationsForCountry(formData.country);
  }, [formData.country]);

  const availableDistricts = useMemo(() => {
    if (!formData.state) return [];
    const stateObj = availableStates.find(s => s.state === formData.state);
    return stateObj ? stateObj.districts : [];
  }, [formData.state, availableStates]);

  const availableCities = useMemo(() => {
    if (!formData.district) return [];
    const districtObj = availableDistricts.find(d => d.name === formData.district);
    return districtObj ? districtObj.cities : [];
  }, [formData.district, availableDistricts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.website) {
      // Honeypot caught a spammer
      setIsSpam(true);
      setIsSubmitted(true);
      return;
    }
    setIsSpam(false);
    setIsSubmitted(true);
    // Simulate an API call
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: '', email: '', website: '', country: '', state: '', district: '', city: '', subject: '', message: '' });
    }, 5000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const next = { ...prev, [name]: value };
      if (name === 'country') {
        next.state = '';
        next.district = '';
        next.city = '';
      } else if (name === 'state') {
        next.district = '';
        next.city = '';
      } else if (name === 'district') {
        next.city = '';
      }
      return next;
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 md:py-20 animate-in fade-in duration-300 w-full">
      <BackButton onClick={onBack} className="mb-8" />
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white mb-6 tracking-tight">
          Get in Touch
        </h1>
        <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Have a question, feedback, or a business inquiry? We'd love to hear from you. Drop us a message below and our team will get back to you shortly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Contact Information */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl p-8 border border-zinc-200 dark:border-zinc-700/50">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Contact Information</h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-500 rounded-xl">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-white">Email</p>
                  <a 
                    href="mailto:admin@videxnews.com" 
                    className="text-zinc-500 dark:text-zinc-400 mt-1 hover:underline hover:text-red-600 dark:hover:text-red-400 block font-medium"
                  >
                    admin@videxnews.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-500 rounded-xl">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-white">Phone</p>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-1">+91 9440566494</p>
                  <p className="text-zinc-500 dark:text-zinc-400">Mon-Fri, 9am to 5pm PST</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-500 rounded-xl">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-white">Office</p>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-1">100 Innovation Drive</p>
                  <p className="text-zinc-500 dark:text-zinc-400">San Francisco, CA 94103</p>
                  <p className="text-zinc-500 dark:text-zinc-400">United States</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 md:p-10 border border-zinc-200 dark:border-zinc-800 shadow-sm">
            {isSubmitted ? (
              <div className="flex flex-col items-center justify-center text-center h-full py-12 animate-in zoom-in duration-300">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-500 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-3">Message Sent!</h3>
                <p className="text-zinc-500 dark:text-zinc-400 max-w-md">
                  Thank you for reaching out. We've received your message and will get back to you as soon as possible.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Honeypot field (hidden from real users, visible to bots) */}
                <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    type="text"
                    id="website"
                    name="website"
                    tabIndex={-1}
                    value={formData.website}
                    onChange={handleChange}
                    autoComplete="off"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium text-zinc-900 dark:text-zinc-300">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-zinc-900 dark:text-white"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium text-zinc-900 dark:text-zinc-300">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-zinc-900 dark:text-white"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="country" className="text-sm font-medium text-zinc-900 dark:text-zinc-300">
                      Country
                    </label>
                    <select
                      id="country"
                      name="country"
                      required
                      value={formData.country}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-zinc-900 dark:text-white appearance-none"
                    >
                      <option value="" disabled>Select a country</option>
                      {COUNTRIES.map(c => (
                        <option key={c.code} value={c.code}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="state" className="text-sm font-medium text-zinc-900 dark:text-zinc-300">
                      State / Region
                    </label>
                    <select
                      id="state"
                      name="state"
                      required
                      disabled={!formData.country || availableStates.length === 0}
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-zinc-900 dark:text-white appearance-none disabled:opacity-50"
                    >
                      <option value="" disabled>Select a state</option>
                      {availableStates.map(s => (
                        <option key={s.state} value={s.state}>{s.state}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="district" className="text-sm font-medium text-zinc-900 dark:text-zinc-300">
                      District
                    </label>
                    <select
                      id="district"
                      name="district"
                      required
                      disabled={!formData.state || availableDistricts.length === 0}
                      value={formData.district}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-zinc-900 dark:text-white appearance-none disabled:opacity-50"
                    >
                      <option value="" disabled>Select a district</option>
                      {availableDistricts.map(d => (
                        <option key={d.name} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="city" className="text-sm font-medium text-zinc-900 dark:text-zinc-300">
                      City
                    </label>
                    <select
                      id="city"
                      name="city"
                      required
                      disabled={!formData.district || availableCities.length === 0}
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-zinc-900 dark:text-white appearance-none disabled:opacity-50"
                    >
                      <option value="" disabled>Select a city</option>
                      {availableCities.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="subject" className="text-sm font-medium text-zinc-900 dark:text-zinc-300">
                    Subject
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-zinc-900 dark:text-white appearance-none"
                  >
                    <option value="" disabled>Select a topic</option>
                    <option value="general">General Inquiry</option>
                    <option value="support">Technical Support</option>
                    <option value="press">Press & Media</option>
                    <option value="feedback">Feedback</option>
                    <option value="partnerships">Partnerships</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-medium text-zinc-900 dark:text-zinc-300">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-zinc-900 dark:text-white resize-none"
                    placeholder="How can we help you today?"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

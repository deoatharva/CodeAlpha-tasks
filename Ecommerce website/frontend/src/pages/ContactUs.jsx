import React, { useState } from 'react';
import { FiMail, FiPhone, FiMapPin, FiClock, FiPlus, FiMinus } from 'react-icons/fi';

const ContactUs = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      q: "How does the lifetime warranty work?",
      a: "If your umbrella frame snaps or canopy fabric tears due to workmanship, we replace it. Simply email support@umbrellahub.com with your Order ID and photo of the issue to initiate a claim."
    },
    {
      q: "Do you ship worldwide?",
      a: "Yes! We offer standard and express worldwide shipping. Shipping is free for orders over $75 within North America and Europe."
    },
    {
      q: "What is your return policy?",
      a: "We offer a 30-day risk-free trial. If you are not satisfied with your umbrella, you can return it in its original packaging for a full refund."
    },
    {
      q: "Can I print a custom logo on umbrellas?",
      a: "Yes. For corporate events, wedding favors, or custom branding, please select 'Bulk Ordering' or contact corporate@umbrellahub.com."
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && email && message) {
      setSubmitted(true);
      setName(''); setEmail(''); setSubject(''); setMessage('');
      setTimeout(() => setSubmitted(false), 4000);
    }
  };

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
      
      {/* Page Header */}
      <div className="text-center mb-16 max-w-2xl mx-auto">
        <span className="text-accent text-xs font-bold uppercase tracking-[0.2em]">Get in Touch</span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-metallic tracking-tight mt-2.5 mb-4">Contact Our Team</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Need support with a warranty claim, bulk ordering, or tracking? Drop us a line and our weather response staff will reply within 12 hours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-20">
        
        {/* Support details cards */}
        <div className="flex flex-col gap-4">
          
          <div className="glass border border-slate-900 rounded-2xl p-5 flex gap-4 items-center">
            <div className="p-3 bg-accent/10 border border-accent/20 rounded-xl text-accent">
              <FiMail className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Email Support</span>
              <span className="text-sm font-bold text-slate-300">support@umbrellahub.com</span>
            </div>
          </div>

          <div className="glass border border-slate-900 rounded-2xl p-5 flex gap-4 items-center">
            <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400">
              <FiPhone className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Call Headquarters</span>
              <span className="text-sm font-bold text-slate-300">+1 (800) 555-0199</span>
            </div>
          </div>

          <div className="glass border border-slate-900 rounded-2xl p-5 flex gap-4 items-center">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <FiClock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Support Hours</span>
              <span className="text-sm font-bold text-slate-300">Mon - Fri: 8AM - 6PM PST</span>
            </div>
          </div>

        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 glass border border-slate-900 rounded-3xl p-6 md:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-semibold">Your Name *</label>
                <input
                  type="text"
                  required
                  className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-accent"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-semibold">Email Address *</label>
                <input
                  type="email"
                  required
                  className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-accent"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 uppercase font-semibold">Subject</label>
              <input
                type="text"
                className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-accent"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 uppercase font-semibold">Message *</label>
              <textarea
                rows="4"
                required
                className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-accent"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {submitted && (
              <span className="text-xs text-emerald-400 font-bold">
                Ticket submitted! Our support team will get in touch with you shortly.
              </span>
            )}

            <button
              type="submit"
              className="bg-accent hover:bg-accent-dark text-slate-950 font-bold py-3.5 rounded-full text-xs uppercase tracking-wider transition-colors max-w-[200px]"
            >
              Submit Ticket
            </button>
          </form>
        </div>

      </div>

      {/* Accordion FAQ Section */}
      <div id="faq" className="max-w-3xl mx-auto mb-20 border-t border-slate-900 pt-16">
        <h2 className="text-2xl font-bold text-metallic text-center mb-10">FAQ & Policies</h2>
        <div className="flex flex-col gap-3">
          {faqs.map((faq, index) => (
            <div key={index} className="glass border border-slate-900 rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleFaq(index)}
                className="w-full p-5 flex justify-between items-center text-slate-200 font-bold text-sm text-left hover:bg-slate-900/20"
              >
                <span>{faq.q}</span>
                {openFaq === index ? <FiMinus className="text-accent" /> : <FiPlus className="text-accent" />}
              </button>
              {openFaq === index && (
                <div className="px-5 pb-5 text-xs text-slate-400 leading-relaxed border-t border-slate-900/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Mock Map Section */}
      <div className="glass border border-slate-900 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col gap-2">
          <span className="text-accent text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5"><FiMapPin /> Physical Location</span>
          <h3 className="text-xl font-bold text-slate-200">UmbrellaHub HQ</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            100 Rainmaker Way, Suite 400<br />
            Seattle, WA 98101, United States
          </p>
        </div>
        
        {/* Mock Map Art */}
        <div className="w-full md:w-80 h-32 bg-slate-950 border border-slate-800 rounded-2xl relative overflow-hidden flex items-center justify-center font-bold text-slate-700 text-xs">
          {/* subtle coordinate lines art */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0b192c_1px,transparent_1px),linear-gradient(to_bottom,#0b192c_1px,transparent_1px)] bg-[size:14px_24px] opacity-30"></div>
          <div className="absolute w-4 h-4 rounded-full bg-accent/20 border border-accent animate-ping"></div>
          <div className="absolute w-2 h-2 rounded-full bg-accent"></div>
          <span className="absolute bottom-2 right-3 text-[8px] text-slate-500 font-normal">GPS: 47.6062° N, 122.3321° W</span>
          <span className="relative z-10 text-slate-400">Map View (Seattle Office)</span>
        </div>
      </div>

    </div>
  );
};

export default ContactUs;
